// Test framework dependencies
import { describe, test, expect, vi, beforeEach } from 'vitest'

// Things we need to mock
import { personalNameChangeController } from '../../../../src/controllers/personal/personal-name-change-controller.js'
const { viewPersonalNameChange, submitPersonalNameChange } = personalNameChangeController

// Thing under test
import { personalNameChangeRoutes } from '../../../../src/routes/personal/personal-name-change-routes.js'
const [getPersonalNameChange, postPersonalNameChange] = personalNameChangeRoutes

vi.mock('../../../../src/controllers/personal/personal-name-change-controller.js', () => ({
  personalNameChangeController: {
    viewPersonalNameChange: vi.fn(),
    submitPersonalNameChange: vi.fn()
  }
}))

let request
let h

describe('personal name change', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('GET /personal-name-change', () => {
    describe('when a request is valid', () => {
      beforeEach(() => {
        viewPersonalNameChange.mockReturnValue({ name: 'John Doe' })
      })

      test('should have the correct method and path configured', () => {
        expect(getPersonalNameChange.method).toBe('GET')
        expect(getPersonalNameChange.path).toBe('/account-name-change')
      })

      test('should have a field accessibility guard pre-handler', () => {
        const fieldGuard = getPersonalNameChange.options.pre[0]

        expect(getPersonalNameChange.options.pre).toHaveLength(1)
        expect(fieldGuard).toBeDefined()
        expect(fieldGuard.method).toBeDefined()
      })

      test('it calls the correct viewPersonalNameChange controller', async () => {
        await getPersonalNameChange.handler(request, h)

        expect(viewPersonalNameChange).toHaveBeenCalled()
      })
    })
  })

  describe('POST /personal-name-change', () => {
    beforeEach(() => {
      submitPersonalNameChange.mockReturnValue({ name: 'John Doe' })
    })

    describe('when a request succeeds', () => {
      test('should have the correct method and path configured', () => {
        expect(postPersonalNameChange.method).toBe('POST')
        expect(postPersonalNameChange.path).toBe('/account-name-change')
      })

      test('should have a field accessibility guard pre-handler', () => {
        const fieldGuard = postPersonalNameChange.options.pre[0]

        expect(postPersonalNameChange.options.pre).toHaveLength(1)
        expect(fieldGuard).toBeDefined()
        expect(fieldGuard.method).toBeDefined()
      })

      test('it calls the correct submitPersonalNameChange controller', async () => {
        await postPersonalNameChange.handler(request, h)

        expect(submitPersonalNameChange).toHaveBeenCalled()
      })
    })
  })
})
