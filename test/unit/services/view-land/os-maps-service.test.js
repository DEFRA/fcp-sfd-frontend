// Test framework dependencies
import { vi, describe, test, expect, beforeEach } from 'vitest'

const mockConfigGet = vi.fn()
const mockLoggerError = vi.fn()

// Mocks
vi.mock('../../../../src/config/index.js', () => ({
  config: {
    get: mockConfigGet
  }
}))

vi.mock('../../../../src/utils/logger.js', () => ({
  createLogger: vi.fn().mockReturnValue({
    error: mockLoggerError
  })
}))

// Thing under test
const { fetchOsTile, buildOsBasemapStyle } = await import('../../../../src/services/view-land/os-maps-service.js')

describe('OS Maps service', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mockConfigGet.mockImplementation((key) => {
      if (key === 'server.baseUrl') {
        return ''
      }

      return {
        apiKey: 'fake-api-key'
      }
    })
  })

  describe('fetchOsTile', () => {
    describe('when the OS Maps API returns a tile', () => {
      test('it calls the OS Maps API with the tile numbers and the API key', async () => {
        global.fetch = vi.fn().mockResolvedValue({
          ok: true,
          arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(4))
        })

        await fetchOsTile({ z: 10, x: 500, y: 300 })

        expect(global.fetch).toHaveBeenCalledWith(
          'https://api.os.uk/maps/raster/v1/zxy/Outdoor_3857/10/500/300.png?key=fake-api-key',
          expect.any(Object)
        )
      })

      test('it gives up if OS takes too long to respond', async () => {
        global.fetch = vi.fn().mockResolvedValue({
          ok: true,
          arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(4))
        })

        await fetchOsTile({ z: 10, x: 500, y: 300 })

        const { signal } = global.fetch.mock.calls[0][1]

        expect(signal).toBeInstanceOf(AbortSignal)
      })

      test('it returns the tile as a buffer', async () => {
        global.fetch = vi.fn().mockResolvedValue({
          ok: true,
          arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(4))
        })

        const result = await fetchOsTile({ z: 10, x: 500, y: 300 })

        expect(Buffer.isBuffer(result)).toBe(true)
      })

      test('it returns the bytes exactly as OS sent them', async () => {
        const bytes = new Uint8Array([137, 80, 78, 71])
        global.fetch = vi.fn().mockResolvedValue({
          ok: true,
          arrayBuffer: vi.fn().mockResolvedValue(bytes.buffer)
        })

        const result = await fetchOsTile({ z: 10, x: 500, y: 300 })

        expect([...result]).toEqual([137, 80, 78, 71])
      })
    })

    describe('when the API key is not set', () => {
      let fetchOsTileWithoutKey

      beforeEach(async () => {
        // A fresh copy of the service, so the "already logged" flag from an earlier test is reset
        vi.resetModules()
        mockConfigGet.mockImplementation(() => ({ apiKey: null }))
        global.fetch = vi.fn()

        const service = await import('../../../../src/services/view-land/os-maps-service.js')
        fetchOsTileWithoutKey = service.fetchOsTile
      })

      test('it does not call the OS Maps API', async () => {
        await fetchOsTileWithoutKey({ z: 10, x: 500, y: 300 })

        expect(global.fetch).not.toHaveBeenCalled()
      })

      test('it returns null', async () => {
        const result = await fetchOsTileWithoutKey({ z: 10, x: 500, y: 300 })

        expect(result).toBeNull()
      })

      test('it logs that the key is not set', async () => {
        await fetchOsTileWithoutKey({ z: 10, x: 500, y: 300 })

        expect(mockLoggerError).toHaveBeenCalledWith('OS Maps API key is not set, so map tiles cannot be fetched')
      })

      describe('and several tiles are requested', () => {
        test('it only logs that the key is not set once', async () => {
          await fetchOsTileWithoutKey({ z: 10, x: 500, y: 300 })
          await fetchOsTileWithoutKey({ z: 10, x: 501, y: 300 })
          await fetchOsTileWithoutKey({ z: 10, x: 502, y: 300 })

          expect(mockLoggerError).toHaveBeenCalledTimes(1)
        })
      })
    })

    describe('when the OS Maps API returns an error status', () => {
      test('it returns null', async () => {
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 403 })

        const result = await fetchOsTile({ z: 10, x: 500, y: 300 })

        expect(result).toBeNull()
      })

      test('it logs the status without the API key', async () => {
        global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 403 })

        await fetchOsTile({ z: 10, x: 500, y: 300 })

        expect(mockLoggerError).toHaveBeenCalledWith('OS Maps API tile request failed with status 403')
      })
    })

    describe('when the call to the OS Maps API fails', () => {
      test('it returns null', async () => {
        global.fetch = vi.fn().mockRejectedValue(new Error('Network error'))

        const result = await fetchOsTile({ z: 10, x: 500, y: 300 })

        expect(result).toBeNull()
      })

      test('it logs the error name', async () => {
        global.fetch = vi.fn().mockRejectedValue(new TypeError('fetch failed'))

        await fetchOsTile({ z: 10, x: 500, y: 300 })

        expect(mockLoggerError).toHaveBeenCalledWith('Error connecting to OS Maps API: TypeError')
      })

      test('it does not log the API key even if the error contains the OS URL', async () => {
        global.fetch = vi.fn().mockRejectedValue(
          new Error('request to https://api.os.uk/maps/raster/v1/zxy/Outdoor_3857/10/500/300.png?key=fake-api-key failed')
        )

        await fetchOsTile({ z: 10, x: 500, y: 300 })

        expect(JSON.stringify(mockLoggerError.mock.calls)).not.toContain('fake-api-key')
      })
    })

    describe('when OS takes too long to respond', () => {
      test('it returns null', async () => {
        global.fetch = vi.fn().mockRejectedValue(new DOMException('The operation timed out', 'TimeoutError'))

        const result = await fetchOsTile({ z: 10, x: 500, y: 300 })

        expect(result).toBeNull()
      })
    })

    describe('when reading the tile from the OS response fails', () => {
      test('it returns null', async () => {
        global.fetch = vi.fn().mockResolvedValue({
          ok: true,
          arrayBuffer: vi.fn().mockRejectedValue(new Error('Stream error'))
        })

        const result = await fetchOsTile({ z: 10, x: 500, y: 300 })

        expect(result).toBeNull()
      })
    })
  })

  describe('buildOsBasemapStyle', () => {
    describe('when the public URL of the service is configured', () => {
      test('it points the tiles at our own tile route on that URL', () => {
        mockConfigGet.mockImplementation((key) => key === 'server.baseUrl' ? 'https://farm-and-land.service.defra.gov.uk/' : '')
        const request = {
          server: { info: { protocol: 'http' } },
          info: { host: 'fcp-sfd-frontend.prod.cdp-int.defra.cloud' }
        }

        const result = buildOsBasemapStyle(request)

        expect(result.sources['os-raster'].tiles).toEqual([
          'https://farm-and-land.service.defra.gov.uk/view-land/os-tiles/{z}/{x}/{y}'
        ])
      })
    })

    describe('when the public URL of the service ends with several slashes', () => {
      test('it removes all of the trailing slashes', () => {
        mockConfigGet.mockImplementation((key) => key === 'server.baseUrl' ? 'https://farm-and-land.service.defra.gov.uk///' : '')
        const request = {
          server: { info: { protocol: 'http' } },
          info: { host: 'localhost:3000' }
        }

        const result = buildOsBasemapStyle(request)

        expect(result.sources['os-raster'].tiles).toEqual([
          'https://farm-and-land.service.defra.gov.uk/view-land/os-tiles/{z}/{x}/{y}'
        ])
      })
    })

    describe('when the request is made locally', () => {
      test('it points the tiles at our own tile route using the server protocol', () => {
        const request = {
          server: { info: { protocol: 'http' } },
          info: { host: 'localhost:3000' }
        }

        const result = buildOsBasemapStyle(request)

        expect(result.sources['os-raster'].tiles).toEqual([
          'http://localhost:3000/view-land/os-tiles/{z}/{x}/{y}'
        ])
      })

      test('it limits the tiles to the zoom levels OS provides', () => {
        const request = {
          server: { info: { protocol: 'http' } },
          info: { host: 'localhost:3000' }
        }

        const result = buildOsBasemapStyle(request)

        expect(result.sources['os-raster'].minzoom).toBe(7)
        expect(result.sources['os-raster'].maxzoom).toBe(20)
      })

      test('it does not contain the API key', () => {
        const request = {
          server: { info: { protocol: 'http' } },
          info: { host: 'localhost:3000' }
        }

        const result = buildOsBasemapStyle(request)

        expect(JSON.stringify(result)).not.toContain('fake-api-key')
      })
    })
  })
})
