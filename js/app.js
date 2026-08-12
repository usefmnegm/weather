/**
 * WEATHERLY DASHBOARD - MAIN APPLICATION CONTROLLER
 * Coordinates WeatherAPI data fetching, UI updates, state management,
 * temperature unit toggles (°C / °F), theme switching, recent searches,
 * and Geolocation API.
 */

const App = {
  state: {
    theme: CONFIG.APP.DEFAULT_THEME,
    unit: CONFIG.APP.DEFAULT_UNIT, // 'C' or 'F'
    activeCity: '',
    activeCoords: null, // { lat, lon }
    activeRawData: null, // Caches raw WeatherAPI JSON for instant unit toggling
    recentSearches: []
  },

  /**
   * Initializes application state and event listeners.
   */
  init() {
    this._loadSavedPreferences();
    this._setupEventListeners();
    UI.updateHeaderState(this.state.theme, this.state.unit);
    UI.renderRecentSearches(this.state.recentSearches, (city) => this.searchCity(city));
    UI.showEmptyState();
  },

  /**
   * Loads saved preferences from localStorage.
   */
  _loadSavedPreferences() {
    try {
      const savedTheme = localStorage.getItem(CONFIG.STORAGE_KEYS.THEME);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        this.state.theme = savedTheme;
      }

      const savedUnit = localStorage.getItem(CONFIG.STORAGE_KEYS.UNIT);
      if (savedUnit === 'C' || savedUnit === 'F') {
        this.state.unit = savedUnit;
      }

      const savedRecent = localStorage.getItem(CONFIG.STORAGE_KEYS.RECENT_SEARCHES);
      if (savedRecent) {
        const parsed = JSON.parse(savedRecent);
        if (Array.isArray(parsed)) {
          this.state.recentSearches = parsed;
        }
      }
    } catch (e) {
      console.warn('Unable to access localStorage:', e);
    }
  },

  /**
   * Sets up event listeners for search form, buttons, and switches.
   */
  _setupEventListeners() {
    // Form Submit
    UI.elements.searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = UI.elements.searchInput.value;
      this.searchCity(val);
    });

    // Input Change & Clear Button Visibility
    UI.elements.searchInput.addEventListener('input', () => {
      const val = UI.elements.searchInput.value;
      if (val.length > 0) {
        UI.elements.clearInputBtn.classList.remove('hidden');
      } else {
        UI.elements.clearInputBtn.classList.add('hidden');
      }
      UI.clearValidation();
    });

    // Clear Input Button Click
    UI.elements.clearInputBtn.addEventListener('click', () => {
      UI.elements.searchInput.value = '';
      UI.elements.clearInputBtn.classList.add('hidden');
      UI.clearValidation();
      UI.elements.searchInput.focus();
    });

    // Use My Location Button
    UI.elements.locationBtn.addEventListener('click', () => {
      this.useCurrentLocation();
    });

    // Theme Toggle Button
    UI.elements.themeToggleBtn.addEventListener('click', () => {
      this.toggleTheme();
    });

    // Temperature Unit Toggles
    UI.elements.unitCelsiusBtn.addEventListener('click', () => {
      this.setTemperatureUnit('C');
    });

    UI.elements.unitFahrenheitBtn.addEventListener('click', () => {
      this.setTemperatureUnit('F');
    });

    // Alert Banner Close Button
    UI.elements.alertClose.addEventListener('click', () => {
      UI.clearError();
    });

    // Clear Recent Searches History
    UI.elements.clearRecentBtn.addEventListener('click', () => {
      this.clearRecentSearches();
    });
  },

  /**
   * Executes city search against WeatherAPI.com.
   * @param {string} rawCity
   */
  async searchCity(rawCity) {
    const cleanCity = Utils.sanitizeInput(rawCity);

    if (!cleanCity) {
      UI.showValidation('Please enter a city name.');
      return;
    }

    UI.clearValidation();
    UI.showLoading();
    this.state.activeCity = cleanCity;
    this.state.activeCoords = null;

    try {
      // Single API call to /forecast.json retrieves current + daily + hourly weather!
      const rawData = await API.getWeatherByCity(cleanCity);
      this.state.activeRawData = rawData;

      this.renderCurrentView();

      const cityDisplayName = rawData.location?.name || cleanCity;
      this._saveRecentSearch(cityDisplayName);
      UI.hideLoading();

    } catch (error) {
      UI.hideLoading();
      UI.showError(error.message || 'Unable to fetch weather data right now.');
    }
  },

  /**
   * Retrieves user location coordinates via browser Geolocation API.
   */
  useCurrentLocation() {
    if (!('geolocation' in navigator)) {
      UI.showError('Geolocation is not supported by your browser.');
      return;
    }

    UI.showLoading();

    const geoOptions = {
      enableHighAccuracy: true,
      timeout: CONFIG.APP.GEO_TIMEOUT_MS,
      maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        this.state.activeCoords = { lat, lon };

        try {
          const rawData = await API.getWeatherByLocation(lat, lon);
          this.state.activeRawData = rawData;

          const cityName = rawData.location?.name || '';
          this.state.activeCity = cityName;
          UI.elements.searchInput.value = cityName;
          if (cityName) {
            UI.elements.clearInputBtn.classList.remove('hidden');
            this._saveRecentSearch(cityName);
          }

          this.renderCurrentView();
          UI.hideLoading();
        } catch (err) {
          UI.hideLoading();
          UI.showError(err.message || 'Unable to retrieve weather for your location.');
        }
      },
      (error) => {
        UI.hideLoading();
        let msg = 'Unable to access your location.';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Location access was denied. Please check your browser permissions.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          msg = 'Location information is currently unavailable.';
        } else if (error.code === error.TIMEOUT) {
          msg = 'Location request timed out. Please search for your city manually.';
        }
        UI.showError(msg);
      },
      geoOptions
    );
  },

  /**
   * Renders UI views using cached WeatherAPI raw JSON.
   */
  renderCurrentView() {
    if (!this.state.activeRawData) return;

    const unitSymbol = `°${this.state.unit}`;
    const parsedData = this._parseWeatherApiResponse(this.state.activeRawData, this.state.unit);

    UI.renderCurrentWeather(parsedData.current, unitSymbol);
    UI.renderWeatherDetails(parsedData.details);
    UI.renderHourlyForecast(parsedData.hourly, unitSymbol);
    UI.renderDailyForecast(parsedData.daily, unitSymbol);
  },

  /**
   * Toggles Dark and Light Theme.
   */
  toggleTheme() {
    this.state.theme = this.state.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.THEME, this.state.theme);
    } catch (e) {
      console.warn('Unable to save theme preference:', e);
    }
    UI.updateHeaderState(this.state.theme, this.state.unit);
  },

  /**
   * Toggles temperature unit (°C / °F) and updates view instantly.
   * @param {string} newUnit - 'C' or 'F'
   */
  setTemperatureUnit(newUnit) {
    if (this.state.unit === newUnit) return;

    this.state.unit = newUnit;
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.UNIT, newUnit);
    } catch (e) {
      console.warn('Unable to save temperature unit:', e);
    }

    UI.updateHeaderState(this.state.theme, this.state.unit);

    // Re-render UI instantly from cached raw WeatherAPI data!
    if (this.state.activeRawData) {
      this.renderCurrentView();
    }
  },

  /**
   * Saves searched city to localStorage (max 5, deduplicated).
   * @param {string} city
   */
  _saveRecentSearch(city) {
    if (!city) return;
    
    const normalized = city.trim();
    let list = this.state.recentSearches.filter(c => c.toLowerCase() !== normalized.toLowerCase());
    list.unshift(normalized);

    if (list.length > CONFIG.APP.MAX_RECENT_SEARCHES) {
      list = list.slice(0, CONFIG.APP.MAX_RECENT_SEARCHES);
    }

    this.state.recentSearches = list;
    try {
      localStorage.setItem(CONFIG.STORAGE_KEYS.RECENT_SEARCHES, JSON.stringify(list));
    } catch (e) {
      console.warn('Unable to save recent search to localStorage:', e);
    }

    UI.renderRecentSearches(this.state.recentSearches, (c) => this.searchCity(c));
  },

  /**
   * Clears saved recent searches.
   */
  clearRecentSearches() {
    this.state.recentSearches = [];
    try {
      localStorage.removeItem(CONFIG.STORAGE_KEYS.RECENT_SEARCHES);
    } catch (e) {
      console.warn('Unable to clear recent searches:', e);
    }
    UI.renderRecentSearches([], null);
  },

  /**
   * Parses official WeatherAPI.com JSON payload into normalized UI structures.
   * @param {Object} raw - WeatherAPI response object
   * @param {string} unit - 'C' or 'F'
   * @returns {Object} { current, details, hourly, daily }
   */
  _parseWeatherApiResponse(raw, unit = 'C') {
    const isFahrenheit = unit === 'F';
    const loc = raw.location || {};
    const curr = raw.current || {};
    const astro = raw.forecast?.forecastday?.[0]?.astro || {};

    // 1. Current Weather Card Data
    const current = {
      city: loc.name || '',
      country: loc.country || '',
      dateStr: loc.localtime ? Utils.formatDate(loc.localtime) : Utils.formatDate(new Date()),
      timeStr: loc.localtime ? Utils.formatTime(loc.localtime) : '',
      temp: isFahrenheit ? curr.temp_f : curr.temp_c,
      feelsLike: isFahrenheit ? curr.feelslike_f : curr.feelslike_c,
      condition: curr.condition?.text || '',
      iconUrl: curr.condition?.icon || ''
    };

    // 2. Weather Highlights Details Cards
    const details = {
      humidity: curr.humidity,
      windSpeed: isFahrenheit ? curr.wind_mph : curr.wind_kph,
      windSpeedUnit: isFahrenheit ? 'mph' : 'km/h',
      windDir: curr.wind_dir ? `${curr.wind_dir} (${curr.wind_degree}°)` : (curr.wind_degree ? `${curr.wind_degree}°` : null),
      pressure: curr.pressure_mb,
      visibility: isFahrenheit ? curr.vis_miles : curr.vis_km,
      clouds: curr.cloud,
      uvIndex: curr.uv,
      sunrise: astro.sunrise || null,
      sunset: astro.sunset || null,
      precipitation: isFahrenheit ? curr.precip_in : curr.precip_mm
    };

    // 3. Hourly Forecast (from today's 24 hours in forecastday[0].hour)
    const rawHourly = raw.forecast?.forecastday?.[0]?.hour || [];
    const hourly = rawHourly.slice(0, 12).map(item => ({
      timeStr: item.time ? Utils.formatTime(item.time) : '',
      temp: isFahrenheit ? item.temp_f : item.temp_c,
      condition: item.condition?.text || '',
      iconUrl: item.condition?.icon || ''
    }));

    // 4. Daily Multi-Day Forecast (from forecastday array)
    const rawDaily = raw.forecast?.forecastday || [];
    const daily = rawDaily.map(dayItem => {
      const dayData = dayItem.day || {};
      return {
        dayName: dayItem.date ? Utils.formatDate(dayItem.date).split(',')[0] : '',
        condition: dayData.condition?.text || '',
        iconUrl: dayData.condition?.icon || '',
        tempMax: isFahrenheit ? dayData.maxtemp_f : dayData.maxtemp_c,
        tempMin: isFahrenheit ? dayData.mintemp_f : dayData.mintemp_c,
        chanceOfRain: dayData.daily_chance_of_rain || 0
      };
    });

    return { current, details, hourly, daily };
  }
};

// Auto-initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
