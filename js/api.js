/**
 * WEATHERLY DASHBOARD - API MODULE
 * Isolated WeatherAPI.com Integration. Handles HTTP fetch requests, status code checking,
 * network failure detection, and JSON extraction.
 */

const API = {
  /**
   * Internal helper to perform fetch requests to WeatherAPI.com endpoints.
   * @param {string} query - Location query (city name or "lat,lon")
   * @returns {Promise<Object>} Processed API response JSON
   */
  async _fetchForecast(query) {
    if (!navigator.onLine) {
      throw new Error('Network connection failed. Please check your internet connection.');
    }

    if (!CONFIG.API.BASE_URL || !CONFIG.API.API_KEY) {
      throw new Error('API Key or Base URL is missing. Please configure js/config.js.');
    }

    const encodedQuery = encodeURIComponent(query);
    const url = `${CONFIG.API.BASE_URL}${CONFIG.API.ENDPOINTS.FORECAST}?key=${CONFIG.API.API_KEY}&q=${encodedQuery}&days=${CONFIG.API.DEFAULT_DAYS}&aqi=no&alerts=no`;

    try {
      const response = await fetch(url);
      const data = await response.json().catch(() => null);

      if (!response.ok || (data && data.error)) {
        const errorCode = data?.error?.code;
        const errorMsg = data?.error?.message || '';

        // 1006: No matching location found
        if (response.status === 400 || errorCode === 1006) {
          throw new Error('City not found. Please check the spelling and try again.');
        } else if (response.status === 401 || response.status === 403 || errorCode === 1002 || errorCode === 2006) {
          throw new Error('Invalid API key. Please check your API key in js/config.js.');
        } else if (response.status === 429 || errorCode === 2007) {
          throw new Error('API rate limit exceeded. Please try again later.');
        } else if (response.status >= 500) {
          throw new Error('Weather service server error. Please try again later.');
        } else {
          throw new Error(errorMsg || 'Unable to fetch weather data right now.');
        }
      }

      if (!data || !data.location || !data.current) {
        throw new Error('Weather data is currently unavailable.');
      }

      return data;
    } catch (error) {
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Network connection failed. Please check your internet connection.');
      }
      throw error;
    }
  },

  /**
   * Fetches weather and multi-day forecast for a city name.
   * @param {string} cityName
   * @returns {Promise<Object>}
   */
  async getWeatherByCity(cityName) {
    return await this._fetchForecast(cityName);
  },

  /**
   * Fetches weather and multi-day forecast for geographic coordinates.
   * @param {number} lat
   * @param {number} lon
   * @returns {Promise<Object>}
   */
  async getWeatherByLocation(lat, lon) {
    const coordsQuery = `${lat},${lon}`;
    return await this._fetchForecast(coordsQuery);
  }
};
