/**
 * Formats data ready for presenting in the `/personal-fix-list` page
 * @module personalFixListPresenter
 */

import { presenters, constants } from '@defra/fcp-sfd-frontend-engine'

const personalFixListPresenter = (data, payload, errors = null) => {
  const { day, month, year } = formatDateOfBirth(data, payload)
  const showEmailAlreadyRegisteredHelp = errors?.personalEmail?.text === constants.errorMessages.PERSONAL_EMAIL_ALREADY_REGISTERED

  return {
    userName: data.userName ?? null,
    backLink: { href: `/personal-fix?source=${data.source}` },
    pageTitle: 'Your personal details to update',
    metaDescription: 'Your personal details to update.',
    sections: data.orderedSectionsToFix,
    name: formatName(payload, data),
    dateOfBirth: {
      day,
      month,
      year
    },
    personalTelephone: presenters.formatNumber(payload?.personalTelephone, data.changePersonalPhoneNumbers?.personalTelephone, data.telephone),
    personalMobile: presenters.formatNumber(payload?.personalMobile, data.changePersonalPhoneNumbers?.personalMobile, data.mobile),
    personalEmail: payload?.personalEmail ?? data.changePersonalEmail?.personalEmail ?? data.email,
    address: formatAddress(payload, data.changePersonalAddress),
    errors: orderErrors(errors, data.orderedSectionsToFix),
    showEmailAlreadyRegisteredHelp
  }
}

const formatName = (payload, data) => {
  return {
    first:
      payload?.first ??
      data.changePersonalName?.first ??
      data.fullName.first,
    middle:
      payload?.middle ??
      data.changePersonalName?.middle ??
      data.fullName.middle,
    last:
      payload?.last ??
      data.changePersonalName?.last ??
      data.fullName.last
  }
}

const formatAddress = (payload, changePersonalAddress) => {
  if (payload) {
    const {
      address1,
      address2,
      address3,
      city,
      county,
      postcode,
      country
    } = payload

    return { address1, address2, address3, city, county, postcode, country }
  }

  if (changePersonalAddress) {
    return presenters.formatChangedAddress(changePersonalAddress)
  }

  return null
}

/**
 * Builds date of birth values for the form inputs.
 *
 * Values coming from `payload` are always strings (they come from the form).
 * `changePersonalDob` is saved payload data, so these values are also strings.
 *
 * The original date of birth value comes from the DAL and isn’t a string.
 * When falling back to those values we explicitly convert them to strings
 * so all sources are normalised and safe to use in inputs.
 *
 * Null values are handled to avoid showing 'null' in the UI.
 */
const formatDateOfBirth = (data, payload) => {
  if (payload) {
    return {
      day: payload.day ?? '',
      month: payload.month ?? '',
      year: payload.year ?? ''
    }
  }

  return {
    day: data.changePersonalDob?.day ?? data.dateOfBirth.day?.toString() ?? '',
    month: data.changePersonalDob?.month ?? data.dateOfBirth.month?.toString() ?? '',
    year: data.changePersonalDob?.year ?? data.dateOfBirth.year?.toString() ?? ''
  }
}

/**
 * Puts the errors in the same order as the fields on the page, so the error
 * summary matches what the user sees.
 *
 * The template looks errors up by field name (e.g. `errors.first.text`), so
 * the sorted list is turned back into an object keyed by field name.
 */
const orderErrors = (errors, orderedSectionsToFix) => {
  if (!errors) {
    return null
  }

  const { PERSONAL_SECTION_FIELD_ORDER } = constants.interrupterJourney
  const sortedErrors = presenters.sortErrorsBySectionOrder(errors, orderedSectionsToFix, PERSONAL_SECTION_FIELD_ORDER)

  const orderedErrors = {}

  for (const error of sortedErrors) {
    orderedErrors[error.field] = { text: error.text }
  }

  return orderedErrors
}

export {
  personalFixListPresenter
}
