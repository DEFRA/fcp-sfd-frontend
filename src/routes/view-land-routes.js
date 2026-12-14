import Boom from '@hapi/boom'

import { OS_BASEMAP_PATH, OS_TILES_PATH } from '../constants/os-maps.js'
import { buildOsBasemapStyle, fetchOsTile } from '../services/view-land/os-maps-service.js'
import { osTileParamsSchema } from '../schemas/view-land/os-tile-params-schema.js'

const viewLand = {
  method: 'GET',
  path: '/view-land',
  handler: (_request, h) => {
    return h.view('view-land', {
      pageTitle: 'View land',
      backLink: {
        text: 'Back',
        href: '/home'
      }
    })
  }
}

// The map style the browser loads. It points the map at our own tile route below
const osBasemap = {
  method: 'GET',
  path: OS_BASEMAP_PATH,
  handler: (request, h) => {
    return h.response(buildOsBasemapStyle(request)).type('application/json')
  }
}

// Fetches OS tiles for the browser so the OS Maps API key stays on the server
const osTiles = {
  method: 'GET',
  path: OS_TILES_PATH,
  options: {
    validate: {
      params: osTileParamsSchema
    }
  },
  handler: async (request, h) => {
    const { params } = request

    const tile = await fetchOsTile(params)

    if (!tile) {
      throw Boom.badGateway('Unable to get the map tile')
    }

    return h.response(tile).type('image/png')
  }
}

export const viewLandRoutes = [
  viewLand,
  osBasemap,
  osTiles
]
