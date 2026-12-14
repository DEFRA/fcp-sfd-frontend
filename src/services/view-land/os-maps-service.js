/**
 * OS Maps service for the View land map.
 *
 * What it is for
 * The View land page shows a map drawn from OS (Ordnance Survey) Maps API raster tiles. A map is not
 * one big picture. It is a grid of small square pictures called tiles, and the browser only asks for
 * the tiles that are on screen. OS needs an API key to give us tiles, and that key must stay secret.
 * So the browser never talks to OS. It talks to our server, and our server talks to OS.
 *
 * How the pieces fit together
 *   1. The map script (src/client/javascripts/view-land-map.js) asks for a map style from
 *      GET /view-land/os-basemap. That route calls `buildOsBasemapStyle` below.
 *   2. The style tells the map to get its tiles from our own route,
 *      GET /view-land/os-tiles/{z}/{x}/{y}, and tells it which zoom levels have tiles.
 *   3. For every tile on screen the map asks that route for a tile. The route checks the numbers
 *      with the tile params schema, then calls `fetchOsTile` below.
 *   4. `fetchOsTile` adds the API key and fetches the tile from OS, and the route sends the image
 *      back to the browser.
 *
 * Why this is done on the server
 *   - The API key is added in `fetchOsTile` and is never in the style or in any URL the browser sees.
 *   - The browser only calls our own origin, so the Content Security Policy needs no OS host.
 *   - Outbound requests from the server go through the CDP proxy, and api.os.uk is on its allow-list.
 *
 * Configuration
 *   - OS_MAPS_API_KEY: the OS Data Hub project API key (not the secret). See src/config/os-maps.js.
 *   - APP_BASE_URL: the public URL users reach the service on. It is used to build the tile URLs
 *     in the style, and is set in each CDP environment (empty locally).
 *   - The OS tile URL, layer, zoom range and tile path are in src/constants/os-maps.js.
 *
 * OS docs: https://docs.os.uk/os-apis/accessing-os-apis/os-maps-api
 */
import { config } from '../../config/index.js'
import {
  MAP_STYLE_SPEC_VERSION,
  OS_MAPS_BASE_URL,
  OS_MAPS_LAYER,
  OS_MAX_ZOOM,
  OS_MIN_ZOOM,
  OS_TILE_SIZE_PX,
  OS_TILE_TIMEOUT_MS,
  OS_TILES_PATH
} from '../../constants/os-maps.js'
import { createLogger } from '../../utils/logger.js'

const logger = createLogger()

// The map asks for many tiles at once, so without this a missing key would log the same error for
// every tile. Logging it once is enough to show the secret is not set
let hasLoggedMissingKey = false

/**
 * Fetches one map tile from the OS Maps API.
 *
 * The tile numbers are put straight into the OS URL, so the caller must have validated them first
 * (the tile route uses the tile params schema for this).
 *
 * @param {Object} tile - Which tile to get
 * @param {number} tile.z - Zoom level, from OS_MIN_ZOOM to OS_MAX_ZOOM
 * @param {number} tile.x - How far across the tile grid the tile is
 * @param {number} tile.y - How far down the tile grid the tile is
 * @returns {Promise<Buffer|null>} The tile as a PNG image, or null if the API key is not set, OS
 * returned an error, or OS could not be reached in time. The failure is logged, without the API key.
 */
const fetchOsTile = async ({ z, x, y }) => {
  const { apiKey } = config.get('osMapsConfig')

  if (!apiKey) {
    if (!hasLoggedMissingKey) {
      logger.error('OS Maps API key is not set, so map tiles cannot be fetched')
      hasLoggedMissingKey = true
    }

    return null
  }

  // The key is added here, on the server, so it never reaches the browser
  const url = `${OS_MAPS_BASE_URL}/${OS_MAPS_LAYER}/${z}/${x}/${y}.png?key=${apiKey}`

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(OS_TILE_TIMEOUT_MS) })

    if (!response.ok) {
      logger.error(`OS Maps API tile request failed with status ${response.status}`)
      return null
    }

    // A tile is a PNG image, which is raw bytes and not text. arrayBuffer() reads the whole response
    // body as bytes and Buffer.from() wraps them in the type Node and Hapi use for binary data.
    // The bytes are kept exactly as OS sent them, because turning them into a string would corrupt the image
    return Buffer.from(await response.arrayBuffer())
  } catch (error) {
    // Only the error name is logged. The error can include the request URL, which contains the API key
    logger.error(`Error connecting to OS Maps API: ${error.name}`)
    return null
  }
}

/**
 * Builds the public origin (protocol and host) the browser uses to reach us, for example
 * https://farm-and-land.service.defra.gov.uk. MapLibre needs an absolute tile URL.
 *
 * The APP_BASE_URL setting is used when it is set. This matters in CDP, where the server sits
 * behind a load balancer and cannot reliably tell whether the browser used http or https, and
 * where users reach the live service on a vanity URL. Locally it is empty, so the origin is worked
 * out from the request instead.
 *
 * @param {import('@hapi/hapi').Request} request
 * @returns {string}
 */
const getPublicOrigin = (request) => {
  let baseUrl = config.get('server.baseUrl')

  if (!baseUrl) {
    return `${request.server.info.protocol}://${request.info.host}`
  }

  while (baseUrl.endsWith('/')) {
    baseUrl = baseUrl.slice(0, -1)
  }

  return baseUrl
}

/**
 * Builds the map style the browser loads for the OS basemap.
 *
 * A style is a JSON document that tells the map library where its pictures come from. Ours has one
 * raster source (the tiles) and one layer that draws it. The source points at our own tile route,
 * not at OS, so the style never contains the API key.
 *
 * @param {import('@hapi/hapi').Request} request - Used to work out our public origin
 * @returns {Object} A MapLibre style document
 */
const buildOsBasemapStyle = (request) => {
  return {
    version: MAP_STYLE_SPEC_VERSION,
    sources: {
      'os-raster': {
        type: 'raster',
        tiles: [`${getPublicOrigin(request)}${OS_TILES_PATH}`],
        tileSize: OS_TILE_SIZE_PX,
        // The zoom range OS has tiles for. Past the max, MapLibre stretches the last tiles
        // instead of asking for more, so the map blurs rather than showing an error
        minzoom: OS_MIN_ZOOM,
        maxzoom: OS_MAX_ZOOM
      }
    },
    layers: [
      {
        id: 'os-basemap',
        type: 'raster',
        source: 'os-raster'
      }
    ]
  }
}

export {
  fetchOsTile,
  buildOsBasemapStyle
}
