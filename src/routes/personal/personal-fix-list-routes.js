import { utils, schemas, constants, services } from '@defra/fcp-sfd-frontend-engine'

import { personalFixListPresenter } from '../../presenters/personal/personal-fix-list-presenter.js'
import { fetchPersonalFixService } from '../../services/personal/fetch-personal-fix-service.js'
import { checkPersonalEmailRegisteredService } from '../../services/personal/check-personal-email-registered-service.js'
import { PERSONAL_DETAILS_VALIDATION_JOURNEY } from '../../constants/journeys.js'
import { checkInterrupterJourneyPreHandler } from '../pre-handlers.js'

const getPersonalFixList = {
  method: 'GET',
  path: '/personal-fix-list',
  options: {
    pre: [checkInterrupterJourneyPreHandler(PERSONAL_DETAILS_VALIDATION_JOURNEY)]
  },
  handler: async (request, h) => {
    const { yar, auth } = request

    const sessionData = yar.get('personalDetailsValidation') || {}
    const personalDetails = await fetchPersonalFixService(auth.credentials, sessionData)
    const pageData = personalFixListPresenter(personalDetails)

    return h.view('personal/personal-fix-list.njk', pageData)
  }
}

const postPersonalFixList = {
  method: 'POST',
  path: '/personal-fix-list',
  options: {
    pre: [checkInterrupterJourneyPreHandler(PERSONAL_DETAILS_VALIDATION_JOURNEY)]
  },
  handler: async (request, h) => {
    const { yar, auth, payload } = request

    const sessionData = yar.get('personalDetailsValidation')
    const validation = services.validateFixDetails(payload, sessionData.orderedSectionsToFix, schemas.personal)
    const validationErrors = validation.error?.details ?? []

    const emailHasValidationError = validationErrors.some(error => error.path[0] === 'personalEmail')
    const shouldCheckEmail = sessionData.orderedSectionsToFix.includes('email') && !emailHasValidationError

    let emailCheckErrors = []

    // We only check if the email is already registered when the user is fixing their email and it has passed validation
    if (shouldCheckEmail) {
      const emailCheck = await checkPersonalEmailRegisteredService(payload.personalEmail, auth.credentials)
      emailCheckErrors = emailCheck.error ?? []
    }

    const errorDetails = [...validationErrors, ...emailCheckErrors]

    if (errorDetails.length > 0) {
      const errors = utils.formatValidationErrors(errorDetails)
      const personalDetails = await fetchPersonalFixService(auth.credentials, sessionData)
      const pageData = personalFixListPresenter(personalDetails, payload, errors)

      return h.view('personal/personal-fix-list.njk', { ...pageData, errors }).code(constants.statusCodes.BAD_REQUEST).takeover()
    }

    services.setFixSessionData(yar, sessionData, payload, 'personalDetailsValidation', 'personalFixUpdates')

    return h.redirect('/personal-fix-check')
  }
}

export const personalFixListRoutes = [
  getPersonalFixList,
  postPersonalFixList
]
