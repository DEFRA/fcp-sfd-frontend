// Test framework dependencies
import { describe, test, expect, vi, beforeEach } from 'vitest'

// Mocks
vi.mock('@defra/fcp-sfd-frontend-engine', () => ({
  constants: { statusCodes: { BAD_REQUEST: 400 } },
  services: {
    setFixSessionData: vi.fn()
  }
}))

vi.mock('../../../../src/presenters/personal/personal-fix-list-presenter.js', () => ({
  personalFixListPresenter: vi.fn()
}))

vi.mock('../../../../src/services/personal/fetch-personal-fix-service.js', () => ({
  fetchPersonalFixService: vi.fn()
}))

vi.mock('../../../../src/services/personal/validate-personal-fix-service.js', () => ({
  validatePersonalFixService: vi.fn()
}))

// Test helpers
import { services } from '@defra/fcp-sfd-frontend-engine'
import { personalFixListPresenter } from '../../../../src/presenters/personal/personal-fix-list-presenter.js'
import { fetchPersonalFixService } from '../../../../src/services/personal/fetch-personal-fix-service.js'
import { validatePersonalFixService } from '../../../../src/services/personal/validate-personal-fix-service.js'

// Things under test
import { personalFixListRoutes } from '../../../../src/routes/personal/personal-fix-list-routes.js'
const [getPersonalFixList, postPersonalFixList] = personalFixListRoutes

describe('personal fix list routes', () => {
  let request
  let h
  let sessionData

  const credentials = {
    crn: '987654321',
    email: 'test@example.com'
  }

  beforeEach(() => {
    vi.clearAllMocks()

    sessionData = {
      orderedSectionsToFix: ['name', 'email']
    }

    request = {
      yar: {
        get: vi.fn(() => sessionData)
      },
      auth: { credentials },
      payload: {}
    }

    const responseStub = {
      code: vi.fn().mockReturnThis(),
      takeover: vi.fn().mockReturnThis()
    }

    h = {
      redirect: vi.fn(),
      view: vi.fn(() => responseStub)
    }
  })

  describe('GET /personal-fix-list', () => {
    describe('when a request is valid', () => {
      beforeEach(() => {
        fetchPersonalFixService.mockResolvedValue({ some: 'data' })
        personalFixListPresenter.mockReturnValue({ page: 'data' })
      })

      test('should have the correct method and path configured', () => {
        expect(getPersonalFixList.method).toBe('GET')
        expect(getPersonalFixList.path).toBe('/personal-fix-list')
      })

      test('it fetches personal fix data', async () => {
        await getPersonalFixList.handler(request, h)

        expect(fetchPersonalFixService).toHaveBeenCalledWith(credentials, sessionData)
      })

      test('should render personal-fix-list view with page data', async () => {
        await getPersonalFixList.handler(request, h)

        expect(h.view).toHaveBeenCalledWith('personal/personal-fix-list.njk', { page: 'data' })
      })
    })
  })

  describe('POST /personal-fix-list', () => {
    beforeEach(() => {
      request.payload = {
        first: 'John',
        personalEmail: 'john@example.com'
      }
    })

    test('should have the correct method and path configured', () => {
      expect(postPersonalFixList.method).toBe('POST')
      expect(postPersonalFixList.path).toBe('/personal-fix-list')
    })

    describe('when the details are valid', () => {
      beforeEach(() => {
        validatePersonalFixService.mockResolvedValue(null)
      })

      test('it validates the payload against the sections to fix', async () => {
        await postPersonalFixList.handler(request, h)

        expect(validatePersonalFixService).toHaveBeenCalledWith(request.payload, ['name', 'email'], credentials)
      })

      test('it stores the session data and redirects', async () => {
        await postPersonalFixList.handler(request, h)

        expect(services.setFixSessionData).toHaveBeenCalledWith(request.yar, sessionData, request.payload, 'personalDetailsValidation', 'personalFixUpdates')
        expect(h.redirect).toHaveBeenCalledWith('/personal-fix-check')
      })
    })

    describe('when the details are invalid', () => {
      let errors

      beforeEach(() => {
        errors = { first: { text: 'Enter your first name' } }

        validatePersonalFixService.mockResolvedValue(errors)
        fetchPersonalFixService.mockResolvedValue({ some: 'data' })
        personalFixListPresenter.mockReturnValue({ page: 'data', errors })
      })

      test('it fetches personal fix data', async () => {
        await postPersonalFixList.handler(request, h)

        expect(fetchPersonalFixService).toHaveBeenCalledWith(credentials, sessionData)
      })

      test('it presents the page with the payload and errors', async () => {
        await postPersonalFixList.handler(request, h)

        expect(personalFixListPresenter).toHaveBeenCalledWith({ some: 'data' }, request.payload, errors)
      })

      test('it returns the page with the errors and a bad request status', async () => {
        await postPersonalFixList.handler(request, h)

        expect(h.view).toHaveBeenCalledWith('personal/personal-fix-list.njk', { page: 'data', errors })
        expect(h.view().code).toHaveBeenCalledWith(400)
      })

      test('it does not store the session data or redirect', async () => {
        await postPersonalFixList.handler(request, h)

        expect(services.setFixSessionData).not.toHaveBeenCalled()
        expect(h.redirect).not.toHaveBeenCalled()
      })
    })

    describe('when validating the details fails', () => {
      beforeEach(() => {
        validatePersonalFixService.mockRejectedValue(new Error('Failed to check personal email address'))
      })

      test('it rejects without storing the session data or redirecting', async () => {
        await expect(postPersonalFixList.handler(request, h)).rejects.toThrow('Failed to check personal email address')

        expect(services.setFixSessionData).not.toHaveBeenCalled()
        expect(h.redirect).not.toHaveBeenCalled()
      })
    })
  })
})
