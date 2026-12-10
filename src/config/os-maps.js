export const osMapsConfig = {
  osMapsConfig: {
    apiKey: {
      doc: 'API key for the OS Maps API, used server-side only',
      format: String,
      default: null,
      nullable: true,
      sensitive: true,
      env: 'OS_MAPS_API_KEY'
    }
  }
}
