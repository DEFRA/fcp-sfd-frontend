// Test framework dependencies
import { describe, test, expect, beforeEach } from 'vitest'

// Test helpers
import { constants } from '@defra/fcp-sfd-frontend-engine'

// Things under test
import { personalFixListPresenter } from '../../../../src/presenters/personal/personal-fix-list-presenter.js'

describe('personalFixListPresenter', () => {
  let data
  let payload

  beforeEach(() => {
    data = {
      source: 'phone',
      orderedSectionsToFix: ['name', 'dob', 'address', 'phone', 'email'],
      fullName: {
        first: 'Alfred',
        middle: 'J',
        last: 'Waldron'
      },
      dateOfBirth: {
        day: 1,
        month: 2,
        year: 1990
      },
      telephone: '0123456789',
      mobile: '07123456789',
      email: 'test@test.com'
    }

    payload = null
  })

  describe('when provided with personal fix list data', () => {
    test('it correctly presents the data', () => {
      const result = personalFixListPresenter(data, payload)

      expect(result).toEqual({
        userName: null,
        backLink: { href: '/personal-fix?source=phone' },
        pageTitle: 'Your personal details to update',
        metaDescription: 'Your personal details to update.',
        sections: ['name', 'dob', 'address', 'phone', 'email'],
        name: {
          first: 'Alfred',
          middle: 'J',
          last: 'Waldron'
        },
        dateOfBirth: {
          day: '1',
          month: '2',
          year: '1990'
        },
        personalTelephone: '0123456789',
        personalMobile: '07123456789',
        personalEmail: 'test@test.com',
        address: null,
        errors: null,
        showEmailAlreadyRegisteredHelp: false
      })
    })
  })

  describe('the "name" property', () => {
    describe('when provided with a payload', () => {
      beforeEach(() => {
        payload = {
          first: 'New',
          middle: 'Middle',
          last: 'Name'
        }
      })

      test('it should return the payload as the "name" property', () => {
        const result = personalFixListPresenter(data, payload)

        expect(result.name).toEqual({
          first: 'New',
          middle: 'Middle',
          last: 'Name'
        })
      })
    })

    describe('when provided with changed personal name data', () => {
      beforeEach(() => {
        data.changePersonalName = {
          first: 'Changed',
          middle: 'Person',
          last: 'Name'
        }
      })

      test('it should return the changed personal name as the "name" property', () => {
        const result = personalFixListPresenter(data, payload)

        expect(result.name).toEqual({
          first: 'Changed',
          middle: 'Person',
          last: 'Name'
        })
      })
    })
  })

  describe('the "dateOfBirth" property', () => {
    describe('when provided with a payload', () => {
      beforeEach(() => {
        payload = {
          day: '10',
          month: '11',
          year: '2000'
        }
      })

      test('it should return the payload as the "dateOfBirth" property', () => {
        const result = personalFixListPresenter(data, payload)

        expect(result.dateOfBirth).toEqual({
          day: '10',
          month: '11',
          year: '2000'
        })
      })
    })

    describe('when provided with changed date of birth data', () => {
      beforeEach(() => {
        data.changePersonalDob = {
          day: '5',
          month: '6',
          year: '1985'
        }
      })

      test('it should return the changed date of birth as the "dateOfBirth" property', () => {
        const result = personalFixListPresenter(data, payload)

        expect(result.dateOfBirth).toEqual({
          day: '5',
          month: '6',
          year: '1985'
        })
      })
    })
  })

  describe('the "address" property', () => {
    describe('when provided with a payload', () => {
      beforeEach(() => {
        payload = {
          address1: '1 Test Street',
          address2: 'Test Area',
          address3: '',
          city: 'Testville',
          county: 'Testshire',
          postcode: 'TE1 1ST',
          country: 'UK'
        }
      })

      test('it should return the payload as the "address" property', () => {
        const result = personalFixListPresenter(data, payload)

        expect(result.address).toEqual({
          address1: '1 Test Street',
          address2: 'Test Area',
          address3: '',
          city: 'Testville',
          county: 'Testshire',
          postcode: 'TE1 1ST',
          country: 'UK'
        })
      })
    })

    describe('when provided with changed personal address data', () => {
      beforeEach(() => {
        data.changePersonalAddress = {
          address1: '2 Changed Road',
          address2: 'Changed Area',
          address3: '',
          city: 'Changedville',
          county: 'Changedshire',
          postcode: 'CH2 2NG',
          country: 'UK'
        }
      })

      test('it should return the changed personal address as the "address" property', () => {
        const result = personalFixListPresenter(data, payload)

        expect(result.address).toEqual({
          address1: '2 Changed Road',
          address2: 'Changed Area',
          address3: '',
          city: 'Changedville',
          county: 'Changedshire',
          postcode: 'CH2 2NG',
          country: 'UK'
        })
      })
    })

    describe('when no payload and no changed address is provided', () => {
      beforeEach(() => {
        delete data.changePersonalAddress
        payload = null
      })

      test('it should return null as the "address" property', () => {
        const result = personalFixListPresenter(data, payload)

        expect(result.address).toBeNull()
      })
    })
  })

  describe('the "errors" property', () => {
    describe('when there are no errors', () => {
      test('it returns null', () => {
        const result = personalFixListPresenter(data, payload)

        expect(result.errors).toBeNull()
      })
    })

    describe('when there are errors', () => {
      let errors

      beforeEach(() => {
        errors = {
          personalEmail: { text: 'Enter an email address' },
          last: { text: 'Enter last name' },
          middle: { text: 'Middle names must be 100 characters or less' },
          postcode: { text: 'Enter a postcode' },
          year: { text: 'Enter a valid year' }
        }
      })

      test('it returns the errors keyed by field in the order they appear on the page', () => {
        const result = personalFixListPresenter(data, payload, errors)

        expect(Object.entries(result.errors)).toEqual([
          ['middle', { text: 'Middle names must be 100 characters or less' }],
          ['last', { text: 'Enter last name' }],
          ['year', { text: 'Enter a valid year' }],
          ['postcode', { text: 'Enter a postcode' }],
          ['personalEmail', { text: 'Enter an email address' }]
        ])
      })

      describe('and the email section is shown first', () => {
        beforeEach(() => {
          data.orderedSectionsToFix = ['email', 'name', 'dob', 'address', 'phone']
        })

        test('it returns the email error first', () => {
          const result = personalFixListPresenter(data, payload, errors)

          expect(Object.keys(result.errors)).toEqual(['personalEmail', 'middle', 'last', 'year', 'postcode'])
        })
      })
    })
  })

  describe('the "showEmailAlreadyRegisteredHelp" property', () => {
    test('it is true when the email is already registered', () => {
      const errors = { personalEmail: { text: constants.errorMessages.PERSONAL_EMAIL_ALREADY_REGISTERED } }

      const result = personalFixListPresenter(data, payload, errors)

      expect(result.showEmailAlreadyRegisteredHelp).toBe(true)
    })

    test('it is false when the email has a different error', () => {
      const errors = { personalEmail: { text: 'Enter an email address' } }

      const result = personalFixListPresenter(data, payload, errors)

      expect(result.showEmailAlreadyRegisteredHelp).toBe(false)
    })
  })
})
