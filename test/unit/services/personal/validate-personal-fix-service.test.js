// Test framework dependencies
import { describe, test, expect, beforeEach, vi } from 'vitest'

// Mocks
vi.mock('../../../../src/services/personal/check-personal-email-registered-service.js', () => ({
  checkPersonalEmailRegisteredService: vi.fn()
}))

// Test helpers
import { constants } from '@defra/fcp-sfd-frontend-engine'
import { checkPersonalEmailRegisteredService } from '../../../../src/services/personal/check-personal-email-registered-service.js'

// Things under test
import { validatePersonalFixService } from '../../../../src/services/personal/validate-personal-fix-service.js'

describe('validatePersonalFixService', () => {
  let credentials
  let orderedSectionsToFix
  let payload

  beforeEach(() => {
    vi.clearAllMocks()

    credentials = {
      crn: '9123456789',
      sbi: '812345678',
      sessionId: 'test-session-id'
    }

    orderedSectionsToFix = ['name', 'dob', 'email']

    payload = {
      first: 'John',
      middle: '',
      last: 'Smith',
      day: '1',
      month: '2',
      year: '1990',
      personalEmail: 'new-email@test.com'
    }

    checkPersonalEmailRegisteredService.mockResolvedValue({})
  })

  describe('when the details are valid', () => {
    test('it checks whether the personal email is already registered', async () => {
      await validatePersonalFixService(payload, orderedSectionsToFix, credentials)

      expect(checkPersonalEmailRegisteredService).toHaveBeenCalledWith('new-email@test.com', credentials)
    })

    test('it returns null', async () => {
      const result = await validatePersonalFixService(payload, orderedSectionsToFix, credentials)

      expect(result).toBeNull()
    })
  })

  describe('when a field fails validation', () => {
    beforeEach(() => {
      payload.first = ''
    })

    test('it returns the formatted validation error', async () => {
      const result = await validatePersonalFixService(payload, orderedSectionsToFix, credentials)

      expect(result).toEqual({ first: { text: 'Enter first name' } })
    })

    test('it still checks whether the personal email is already registered', async () => {
      await validatePersonalFixService(payload, orderedSectionsToFix, credentials)

      expect(checkPersonalEmailRegisteredService).toHaveBeenCalledWith('new-email@test.com', credentials)
    })
  })

  describe('when email is not a section to fix', () => {
    beforeEach(() => {
      orderedSectionsToFix = ['name', 'dob']
    })

    test('it does not check whether the personal email is already registered', async () => {
      await validatePersonalFixService(payload, orderedSectionsToFix, credentials)

      expect(checkPersonalEmailRegisteredService).not.toHaveBeenCalled()
    })
  })

  describe('when the personal email fails validation', () => {
    beforeEach(() => {
      payload.personalEmail = 'not-an-email'
    })

    test('it does not check whether the personal email is already registered', async () => {
      await validatePersonalFixService(payload, orderedSectionsToFix, credentials)

      expect(checkPersonalEmailRegisteredService).not.toHaveBeenCalled()
    })

    test('it returns the email validation error', async () => {
      const result = await validatePersonalFixService(payload, orderedSectionsToFix, credentials)

      expect(result).toEqual({ personalEmail: { text: 'Enter an email address, like name@example.com' } })
    })
  })

  describe('when the personal email is already registered', () => {
    beforeEach(() => {
      checkPersonalEmailRegisteredService.mockResolvedValue({
        error: [
          {
            message: constants.errorMessages.PERSONAL_EMAIL_ALREADY_REGISTERED,
            path: ['personalEmail']
          }
        ]
      })
    })

    describe('and the date of birth is valid', () => {
      test('it returns only the email error', async () => {
        const result = await validatePersonalFixService(payload, orderedSectionsToFix, credentials)

        expect(result).toEqual({ personalEmail: { text: constants.errorMessages.PERSONAL_EMAIL_ALREADY_REGISTERED } })
      })
    })

    describe('and another field fails validation', () => {
      beforeEach(() => {
        payload.first = ''
      })

      test('it returns both the validation and email errors', async () => {
        const result = await validatePersonalFixService(payload, orderedSectionsToFix, credentials)

        expect(result).toEqual({
          first: { text: 'Enter first name' },
          personalEmail: { text: constants.errorMessages.PERSONAL_EMAIL_ALREADY_REGISTERED }
        })
      })
    })
  })

  describe('when a field in a section not being fixed is invalid', () => {
    beforeEach(() => {
      payload.personalTelephone = 'not a number'
    })

    test('it returns null', async () => {
      const result = await validatePersonalFixService(payload, orderedSectionsToFix, credentials)

      expect(result).toBeNull()
    })
  })

  describe('when checking whether the personal email is already registered fails', () => {
    beforeEach(() => {
      checkPersonalEmailRegisteredService.mockRejectedValue(new Error('Failed to check personal email address'))
    })

    test('it rejects', async () => {
      await expect(validatePersonalFixService(payload, orderedSectionsToFix, credentials)).rejects.toThrow('Failed to check personal email address')
    })
  })
})
