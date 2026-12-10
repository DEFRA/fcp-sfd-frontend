// Test framework dependencies
import { describe, test, expect } from 'vitest'

// Thing under test
import { osTileParamsSchema } from '../../../../src/schemas/view-land/os-tile-params-schema.js'

describe('osTileParamsSchema', () => {
  describe('when the tile numbers are valid', () => {
    test('it accepts them', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: 500, y: 300 })

      expect(error).toBeUndefined()
    })

    test('it turns numbers from the URL text into numbers', () => {
      const { value } = osTileParamsSchema.validate({ z: '10', x: '500', y: '300' })

      expect(value).toEqual({ z: 10, x: 500, y: 300 })
    })
  })

  describe('when the zoom is the lowest OS provides', () => {
    test('it accepts it', () => {
      const { error } = osTileParamsSchema.validate({ z: 7, x: 0, y: 0 })

      expect(error).toBeUndefined()
    })
  })

  describe('when the zoom is the highest OS provides', () => {
    test('it accepts it', () => {
      const { error } = osTileParamsSchema.validate({ z: 20, x: 0, y: 0 })

      expect(error).toBeUndefined()
    })
  })

  describe('when the zoom is one below the lowest OS provides', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 6, x: 0, y: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when the zoom is one above the highest OS provides', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 21, x: 0, y: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when the zoom is a decimal', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 9.5, x: 0, y: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when the zoom is text', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 'abc', x: 0, y: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when x is negative', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: -1, y: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when y is negative', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: 0, y: -1 })

      expect(error).toBeDefined()
    })
  })

  describe('when x is a decimal', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: 1.5, y: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when y is a decimal', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: 0, y: 1.5 })

      expect(error).toBeDefined()
    })
  })

  describe('when x tries to change the OS URL', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: '../secret', y: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when y tries to change the OS URL', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: 0, y: '1/../../x' })

      expect(error).toBeDefined()
    })
  })

  describe('when x is empty', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: '', y: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when a number is missing', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when x is the largest tile at the zoom', () => {
    test('it accepts it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: 1023, y: 0 })

      expect(error).toBeUndefined()
    })
  })

  describe('when x is one more than the largest tile at the zoom', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: 1024, y: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when y is the largest tile at the zoom', () => {
    test('it accepts it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: 0, y: 1023 })

      expect(error).toBeUndefined()
    })
  })

  describe('when y is one more than the largest tile at the zoom', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 10, x: 0, y: 1024 })

      expect(error).toBeDefined()
    })
  })

  describe('when x is a number that is too big to be a tile at any zoom', () => {
    test('it rejects it', () => {
      const { error } = osTileParamsSchema.validate({ z: 20, x: 1e21, y: 0 })

      expect(error).toBeDefined()
    })
  })

  describe('when the zoom is 20 and x and y are the largest tiles at that zoom', () => {
    test('it accepts them', () => {
      const { error } = osTileParamsSchema.validate({ z: 20, x: 1048575, y: 1048575 })

      expect(error).toBeUndefined()
    })
  })
})
