/**
 * Validates the details submitted on the `/personal-fix-list` page
 *
 * Validates every section the user is fixing, then checks whether the personal email is already registered to
 * another customer. The email check only runs when the email is being fixed and has passed validation.
 *
 * Returns the formatted errors, or null when there are no errors
 *
 * @module validatePersonalFixService
 */

import { schemas, services, utils } from '@defra/fcp-sfd-frontend-engine'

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
