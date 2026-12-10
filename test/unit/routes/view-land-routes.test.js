// Test framework dependencies
import { vi, describe, test, expect, beforeEach } from 'vitest'

const mockFetchOsTile = vi.fn()
const mockBuildOsBasemapStyle = vi.fn()

// Mocks
vi.mock('../../../src/services/view-land/os-maps-service.js', () => ({
  fetchOsTile: mockFetchOsTile,
  buildOsBasemapStyle: mockBuildOsBasemapStyle
}))

// Thing under test
const { viewLandRoutes } = await import('../../../src/routes/view-land-routes.js')
const [viewLand, osBasemap, osTiles] = viewLandRoutes

describe('View land endpoint', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET /view-land', () => {
    test('it renders the view land view with a back link to the home page', () => {
      const h = { view: vi.fn() }

      viewLand.handler({}, h)

      expect(h.view).toHaveBeenCalledWith('view-land', {
        pageTitle: 'View land',
        backLink: {
          text: 'Back',
          href: '/home'
        }
      })
    })
  })

  describe('GET /view-land/os-basemap', () => {
    test('it returns the map style as JSON', () => {
      const style = { version: 8 }
      const type = vi.fn()
      const h = { response: vi.fn().mockReturnValue({ type }) }
      mockBuildOsBasemapStyle.mockReturnValue(style)

      osBasemap.handler({}, h)

      expect(h.response).toHaveBeenCalledWith(style)
      expect(type).toHaveBeenCalledWith('application/json')
    })
  })

  describe('GET /view-land/os-tiles/{z}/{x}/{y}', () => {
    describe('when the tile is returned', () => {
      test('it fetches the tile for the requested numbers', async () => {
        const type = vi.fn()
        const h = { response: vi.fn().mockReturnValue({ type }) }
        mockFetchOsTile.mockResolvedValue(Buffer.from('tile'))

        await osTiles.handler({ params: { z: 10, x: 500, y: 300 } }, h)

        expect(mockFetchOsTile).toHaveBeenCalledWith({ z: 10, x: 500, y: 300 })
      })

      test('it returns the tile as a PNG image', async () => {
        const tile = Buffer.from('tile')
        const type = vi.fn()
        const h = { response: vi.fn().mockReturnValue({ type }) }
        mockFetchOsTile.mockResolvedValue(tile)

        await osTiles.handler({ params: { z: 10, x: 500, y: 300 } }, h)

        expect(h.response).toHaveBeenCalledWith(tile)
        expect(type).toHaveBeenCalledWith('image/png')
      })
    })

    describe('when the tile cannot be fetched', () => {
      test('it throws a bad gateway error', async () => {
        const h = { response: vi.fn() }
        mockFetchOsTile.mockResolvedValue(null)

        await expect(osTiles.handler({ params: { z: 10, x: 500, y: 300 } }, h))
          .rejects.toMatchObject({ output: { statusCode: 502 } })
      })
    })

    describe('when the tile numbers are not whole numbers', () => {
      test('it rejects the request', () => {
        const { error } = osTiles.options.validate.params.validate({ z: 10, x: '../secret', y: 300 })

        expect(error).toBeDefined()
      })
    })

    describe('when the zoom is below the zoom OS provides', () => {
      test('it rejects the request', () => {
        const { error } = osTiles.options.validate.params.validate({ z: 3, x: 500, y: 300 })

        expect(error).toBeDefined()
      })
    })

    describe('when the tile numbers are valid', () => {
      test('it accepts the request', () => {
        const { error } = osTiles.options.validate.params.validate({ z: 10, x: 500, y: 300 })

        expect(error).toBeUndefined()
      })
    })
  })
})
