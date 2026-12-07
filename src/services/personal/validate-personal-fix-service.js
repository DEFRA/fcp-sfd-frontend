/**
 * Validates the details submitted on the `/personal-fix-list` page.
 *
 * Wraps the engine's fix details validation and error formatting so the route
 * only has to ask "are there any errors?".
 *
 * When the email is being fixed and has passed validation, it also checks
 * whether the email is already registered to another customer.
 *
 * Returns the errors formatted for the page (keyed by field name), or `null`
 * when the details are valid.
 *
 * @module validatePersonalFixService
 */

import { services, schemas, utils } from '@defra/fcp-sfd-frontend-engine'

import { checkPersonalEmailRegisteredService } from './check-personal-email-registered-service.js'

const validatePersonalFixService = async (payload, orderedSectionsToFix, credentials) => {
  const validation = services.validateFixDetails(payload, orderedSectionsToFix, schemas.personal)
  const errorDetails = validation.error ? [...validation.error.details] : []

  if (shouldCheckEmail(orderedSectionsToFix, errorDetails)) {
    const emailCheck = await checkPersonalEmailRegisteredService(payload.personalEmail, credentials)

    if (emailCheck.error) {
      errorDetails.push(...emailCheck.error)
    }
  }

  if (errorDetails.length === 0) {
    return null
  }

  return utils.formatValidationErrors(errorDetails)
}

const shouldCheckEmail = (orderedSectionsToFix, errorDetails) => {
  const emailIsBeingFixed = orderedSectionsToFix.includes('email')
  const emailHasError = errorDetails.some((error) => error.path.includes('personalEmail'))

  return emailIsBeingFixed && !emailHasError
}

export {
  validatePersonalFixService
}
