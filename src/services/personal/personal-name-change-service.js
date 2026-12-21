/**
 * @personalNameChangeService
 */

import { fetchPersonalChangeService } from './fetch-personal-change-service.js'
import { personalNameChangePresenter } from '../../presenters/personal/personal-name-change-presenter.js'
import { setSessionData } from '../../utils/session/set-session-data.js'
import { utils } from '@defra/fcp-sfd-frontend-engine'
import { personalNameValidator } from '../../validators/personal/personal-name-validator.js'

const viewPersonalNameChangeService = async (yar, credentials) => {
  const personalDetails = await fetchPersonalChangeService(yar, credentials, 'changePersonalName')
  const pageData = personalNameChangePresenter(personalDetails)

  return pageData
}

const submitPersonalNameChangeService = async (yar, credentials, payload) => {
  const validationResult = validate(payload)

  if (!validationResult) {
    setSessionData(yar, 'personalDetailsUpdate', 'changePersonalName', payload)

    return {}
  }

  const personalDetails = await fetchPersonalChangeService(yar, credentials, 'changePersonalName')
  const pageData = personalNameChangePresenter(personalDetails, payload)

  return {
    pageData,
    errors: validationResult
  }
}

const validate = (payload) => {
  const validation = personalNameValidator(payload)

  if (!validation.error) {
    return null
  }
  const errors = utils.formatValidationErrors(validation.error.details || [])

  return {
    errors
  }
}

export {
  viewPersonalNameChangeService,
  submitPersonalNameChangeService
}
