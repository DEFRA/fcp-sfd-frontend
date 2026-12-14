import InteractiveMap from '@defra/interactive-map'
import {
  MAP_BACKGROUND_COLOR,
  MAP_CONTAINER_HEIGHT,
  MAP_MAX_BOUNDS,
  MAP_START_CENTER,
  OS_BASEMAP_PATH,
  OS_MIN_ZOOM
} from '../../constants/os-maps.js'

// The instance is exported so it is used and later code, such as plugins or event handlers, can reach it
const viewLandMap = new InteractiveMap('map', {
  behaviour: 'hybrid',
  mapLabel: 'Map of your land',
  minZoom: OS_MIN_ZOOM,
  zoom: OS_MIN_ZOOM,
  center: MAP_START_CENTER,
  // Not an InteractiveMap option: it is passed on to MapLibre, which stops the map being moved past these edges
  maxBounds: MAP_MAX_BOUNDS,
  containerHeight: MAP_CONTAINER_HEIGHT,
  mapStyle: {
    // Served by our own server, which adds the OS Maps API key to the tile requests
    url: OS_BASEMAP_PATH,
    attribution: `© Crown copyright and database rights ${new Date().getFullYear()} OS`,
    backgroundColor: MAP_BACKGROUND_COLOR
  }
})

export default viewLandMap
