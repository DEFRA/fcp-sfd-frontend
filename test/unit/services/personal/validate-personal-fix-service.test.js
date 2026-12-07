// Test framework dependencies
import { describe, test, expect, beforeEach } from 'vitest'

// Things under test
import { validatePersonalFixService } from '../../../../src/services/personal/validate-personal-fix-service.js'

describe('validatePersonalFixService', () => {
  let payload
  let orderedSectionsToFix

  beforeEach(() => {
    payload = {
      first: 'Alfred',
      middle: 'J',
      last: 'Waldron',
      personalEmail: 'alfred@example.com'
    }

    orderedSectionsToFix = ['name', 'email']
  })

  describe('when the details are valid', () => {
    test('it returns null', () => {
      const result = validatePersonalFixService(payload, orderedSectionsToFix)

      expect(result).toBeNull()
    })
  })

  describe('when a field is invalid', () => {
    beforeEach(() => {
      payload.last = ''
    })

    test('it returns the error keyed by field', () => {
      const result = validatePersonalFixService(payload, orderedSectionsToFix)

      expect(result).toEqual({
        last: { text: 'Enter last name' }
      })
    })
  })

  describe('when a field in a section not being fixed is invalid', () => {
    beforeEach(() => {
      payload.personalTelephone = 'not a number'
    })

    test('it returns null', () => {
      const result = validatePersonalFixService(payload, orderedSectionsToFix)

      expect(result).toBeNull()
    })
  })
})
