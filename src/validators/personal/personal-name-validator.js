/**
 * personalNameValidator
 */

import { schemas } from '@defra/fcp-sfd-frontend-engine'

export const personalNameValidator = (payload) => {
  const schema = schemas.personal.name

  return schema.validate(payload, { abortEarly: false })
}
