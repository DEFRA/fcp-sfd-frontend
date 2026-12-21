import { checkPersonalFieldAccessibleGuard } from '../pre-handlers.js'
import { personalNameChangeController } from '../../controllers/personal/personal-name-change-controller.js'

const getPersonalNameChange = {
  method: 'GET',
  path: '/account-name-change',
  options: {
    pre: [checkPersonalFieldAccessibleGuard('name')]
  },
  handler: personalNameChangeController.viewPersonalNameChange
}

const postPersonalNameChange = {
  method: 'POST',
  path: '/account-name-change',
  options: {
    pre: [checkPersonalFieldAccessibleGuard('name')],
  },
  handler: personalNameChangeController.submitPersonalNameChange
}

export const personalNameChangeRoutes = [
  getPersonalNameChange,
  postPersonalNameChange
]
