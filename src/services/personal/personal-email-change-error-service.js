/**
 * Prepares page data for the personal email change page.
 *
 * Used when:
 *  1. Joi validation fails for the entered email.
 *  2. The email is already registered to another customer.
 *
 * Formats validation or duplicate-email errors and preserves the entered
 * email and personal-details page data.
 *
 * @module personalEmailChangeErrorService
 */

import { utils } from '@defra/fcp-sfd-frontend-engine'

import { fetchPersonalChangeService } from './fetch-personal-change-service.js'
import { personalEmailChangePresenter } from '../../presenters/personal/personal-email-change-presenter.js'

const personalEmailChangeErrorService = async (yar, credentials, personalEmail, error = []) => {
  const errors = utils.formatValidationErrors(error)
  const personalDetails = await fetchPersonalChangeService(yar, credentials, 'changePersonalEmail')
  const pageData = personalEmailChangePresenter(personalDetails, personalEmail, errors)

  return {
    ...pageData,
    errors
  }
}

export {
  personalEmailChangeErrorService
}
