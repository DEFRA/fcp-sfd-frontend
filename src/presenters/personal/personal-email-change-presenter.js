/**
 * Formats data ready for presenting in the `/personal-email-change` page
 * @module personalEmailChangePresenter
 */

import { constants } from '@defra/fcp-sfd-frontend-engine'

const personalEmailChangePresenter = (data, payload, errors = null) => {
  // Show help text only when the email address belongs to another account.
  const showEmailAlreadyRegisteredHelp = errors?.personalEmail?.text === constants.errorMessages.PERSONAL_EMAIL_ALREADY_REGISTERED

  return {
    backLink: { href: '/personal-details' },
    pageTitle: 'What is your personal email address?',
    metaDescription: 'Update the email address for your personal account.',
    userName: data.userName ?? null,
    personalEmail: payload ?? data.changePersonalEmail ?? data.email,
    showEmailAlreadyRegisteredHelp
  }
}

export {
  personalEmailChangePresenter
}
