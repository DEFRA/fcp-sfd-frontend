/**
 * @personalNameChangeController
 */

import { viewPersonalNameChangeService, submitPersonalNameChangeService } from '../../services/personal/personal-name-change-service.js'

const viewPersonalNameChange = async (request, h) => {
  const { yar, auth } = request
  const pageData = await viewPersonalNameChangeService(yar, auth.credentials)

  return h.view('personal/personal-name-change', pageData)
}

const submitPersonalNameChange = async (request, h) => {
  const { yar, auth, payload } = request
  const pageData = await submitPersonalNameChangeService(yar, auth.credentials, payload)

  if (pageData.errors) {
    return h.view('personal/personal-name-change', pageData).code(400)
  }

  return h.redirect('/account-name-check')
}

export const personalNameChangeController = {
  viewPersonalNameChange,
  submitPersonalNameChange
}
