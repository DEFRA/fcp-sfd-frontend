import Joi from 'joi'

import { OS_MAX_ZOOM, OS_MIN_ZOOM } from '../../constants/os-maps.js'

// Validates the {z}/{x}/{y} part of /view-land/os-tiles/{z}/{x}/{y} before we call OS.
//
// Our service builds the OS URL from these three values, so they must be safe to put in it.
// Joi turns the URL text ("9") into a number (9). Anything that isn't a whole number, such as
// "abc", "1.5" or "../", is rejected and the route returns a 400 without calling OS.
//
// z - the zoom level. Must be a whole number between OS_MIN_ZOOM and OS_MAX_ZOOM, the zooms OS has
//     tiles for. Anything outside that range would only get an error back from OS.
// x - how far across the tile grid the tile is. A whole number from 0 up to the largest tile at that
//     zoom. Each zoom has 2 to the power of z tiles across, so the largest is 2 to the power of z, minus 1.
// y - how far down the tile grid the tile is. The same rule as x.
//
// The x and y limit stops requests for tiles that cannot exist, so they never reach OS and use up our
// quota. The limit is worked out from z, so z is checked first.
const maxTileNumber = (z) => {
  return 2 ** z - 1
}

export const osTileParamsSchema = Joi.object({
  z: Joi.number().integer().min(OS_MIN_ZOOM).max(OS_MAX_ZOOM).required(),
  x: Joi.number().integer().min(0).max(Joi.ref('z', { adjust: maxTileNumber })).required(),
  y: Joi.number().integer().min(0).max(Joi.ref('z', { adjust: maxTileNumber })).required()
})
