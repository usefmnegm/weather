/**
 * WEATHERLY DASHBOARD - CONFIGURATION MODULE
 * Centralized WeatherAPI.com Configuration & Application Preferences.
 */

const CONFIG = {
  // WeatherAPI.com Configuration
  API: {
    BASE_URL: 'https://api.weatherapi.com/v1',
    API_KEY: '1818717f59634a9297a202822261208',
    ENDPOINTS: {
      FORECAST: '/forecast.json'
    },
    DEFAULT_DAYS: 5
  },

  // Local Storage Keys
  STORAGE_KEYS: {
    THEME: 'weatherly_theme',
    UNIT: 'weatherly_temp_unit',
    RECENT_SEARCHES: 'weatherly_recent_searches'
  },

  // Application Defaults
  APP: {
    MAX_RECENT_SEARCHES: 5,
    DEFAULT_UNIT: 'C', // 'C' or 'F'
    DEFAULT_THEME: 'dark', // 'dark' or 'light'
    GEO_TIMEOUT_MS: 10000
  }
};
