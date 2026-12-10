// The OS Maps API address we get tiles from. It is the same in every environment, so it is not config
const OS_MAPS_BASE_URL = 'https://api.os.uk/maps/raster/v1/zxy'

// Which OS map style we get. Outdoor shows roads, woods and fields. 3857 is the projection web maps use
const OS_MAPS_LAYER = 'Outdoor_3857'

// Each tile is a square picture 256 pixels wide and high, which is what OS sends
const OS_TILE_SIZE_PX = 256

// The version of the style document format MapLibre reads. It only understands version 8
const MAP_STYLE_SPEC_VERSION = 8

// The map is not one big picture. It is a grid of small square pictures called tiles, and the
// browser only asks for the tiles that are on screen.
// The zoom level is how close in you are. A low number is far away (the whole country) and a high
// number is up close (a single field). Each step up doubles the detail, with a new set of tiles.
//
// OS only has tiles from zoom 7 (the whole of Great Britain) upwards:
//   7 to 16  - up to roughly a village or large field
//   17 to 20 - individual buildings and field boundaries
// We use the full range so people can see their fields. Past the max zoom the map stretches the
// last tiles, so the picture gets blurry instead of more detailed.
// https://docs.os.uk/os-apis/accessing-os-apis/os-maps-api/layers-and-styles
const OS_MIN_ZOOM = 7
const OS_MAX_ZOOM = 20

// The map style the browser loads. It tells the map to get its tiles from OS_TILES_PATH
const OS_BASEMAP_PATH = '/view-land/os-basemap'

// z is the zoom level, x is how far across the grid the tile is and y is how far down.
// MapLibre fills these in for every tile it needs, e.g. /view-land/os-tiles/9/254/166
const OS_TILES_PATH = '/view-land/os-tiles/{z}/{x}/{y}'

// How long we wait for OS to return a tile before giving up. The map asks for many tiles at once,
// so a slow OS must not leave all those requests hanging
const OS_TILE_TIMEOUT_MS = 5000

// Where the map first opens, as [longitude, latitude]. This is roughly the middle of England, so the
// map starts zoomed out on the whole of Great Britain.
// This is a placeholder for now. Once we have the user's land data the map should open framed on
// their land instead, and this would only be used when there is no land to show
const MAP_START_CENTER = [-1.5, 52.8]

// The edges the map cannot be moved past, as [west, south, east, north] in longitude and latitude.
// OS Maps only has tiles for Great Britain, so past these edges the map would be blank.
// The box is slightly bigger than Great Britain so the coast and islands are not cut off
const MAP_MAX_BOUNDS = [-9.5, 49.5, 3, 61.5]

// How tall the map is on the page
const MAP_CONTAINER_HEIGHT = '650px'

// The colour shown behind the map before the tiles load. A pale off-white, close to the OS Outdoor
// map's background, so the change is not jarring when the tiles appear
const MAP_BACKGROUND_COLOR = '#f5f5f0'

export {
  OS_MAPS_BASE_URL,
  OS_MAPS_LAYER,
  OS_TILE_SIZE_PX,
  MAP_STYLE_SPEC_VERSION,
  MAP_START_CENTER,
  MAP_MAX_BOUNDS,
  MAP_CONTAINER_HEIGHT,
  MAP_BACKGROUND_COLOR,
  OS_MIN_ZOOM,
  OS_MAX_ZOOM,
  OS_BASEMAP_PATH,
  OS_TILES_PATH,
  OS_TILE_TIMEOUT_MS
}
