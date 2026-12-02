export const osMapsConfig = {
  osMapsConfig: {
    apiKey: {
      doc: 'API key for the OS Maps API, used server-side only',
      format: String,
      default: null,
      nullable: true,
      sensitive: true,
      env: 'OS_MAPS_API_KEY'
    },
    baseUrl: {
      doc: 'Base URL for OS Maps API raster ZXY tiles',
      format: String,
      default: 'https://api.os.uk/maps/raster/v1/zxy',
      env: 'OS_MAPS_BASE_URL'
    }
  }
}
