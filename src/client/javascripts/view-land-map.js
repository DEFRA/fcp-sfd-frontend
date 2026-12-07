import InteractiveMap from '@defra/interactive-map'
import { MAP_START_CENTER, OS_MIN_ZOOM } from '../../constants/os-maps.js'

// The instance is exported so it is used and later code, such as plugins or event handlers, can reach it
const viewLandMap = new InteractiveMap('map', {
  behaviour: 'hybrid',
  mapLabel: 'Map of your land',
  minZoom: OS_MIN_ZOOM,
  zoom: OS_MIN_ZOOM,
  center: MAP_START_CENTER,
  containerHeight: '650px',
  mapStyle: {
    // Served by our own server, which adds the OS Maps API key to the tile requests
    url: '/view-land/os-basemap',
    attribution: `© Crown copyright and database rights ${new Date().getFullYear()} OS`,
    backgroundColor: '#f5f5f0'
  }
})

export default viewLandMap
