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
// x - how far across the tile grid the tile is. A whole number, 0 or more.
// y - how far down the tile grid the tile is. A whole number, 0 or more.
//
// x and y have no upper limit here. The largest valid value depends on the zoom (2 to the power of
// z, minus 1), and OS returns an error for a tile that doesn't exist, so we don't repeat that check.
export const osTileParamsSchema = Joi.object({
  z: Joi.number().integer().min(OS_MIN_ZOOM).max(OS_MAX_ZOOM).required(),
  x: Joi.number().integer().min(0).required(),
  y: Joi.number().integer().min(0).required()
})
