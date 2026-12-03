/**
 * Validates the details submitted on the `/personal-fix-list` page.
 *
 * Wraps the engine's fix details validation and error formatting so the route
 * only has to ask "are there any errors?".
 *
 * Returns the errors formatted for the page (keyed by field name), or `null`
 * when the details are valid.
 *
 * @module validatePersonalFixService
 */

import { services, schemas, utils } from '@defra/fcp-sfd-frontend-engine'

const validatePersonalFixService = (payload, orderedSectionsToFix) => {
  const validation = services.validateFixDetails(payload, orderedSectionsToFix, schemas.personal)

  if (!validation.error) {
    return null
  }

  return utils.formatValidationErrors(validation.error.details)
}

export {
  validatePersonalFixService
}
