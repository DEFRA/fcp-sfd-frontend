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
    const errorDetails = []

    // Each section is validated on its own, in page order, so that if the email is a
    // duplicate its error is added at the email section's position rather than at the end.
    for (const section of sessionData.orderedSectionsToFix) {
      const validation = services.validateFixDetails(payload, [section], schemas.personal)

      if (validation.error) {
        errorDetails.push(...validation.error.details)
      } else if (section === 'email') {
        // checkPersonalEmailRegisteredService returns an array of Joi-style error details, not a Joi error object
        const emailCheck = await checkPersonalEmailRegisteredService(payload.personalEmail, auth.credentials)

        if (emailCheck.error) {
          errorDetails.push(...emailCheck.error)
        }
      }
    }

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
