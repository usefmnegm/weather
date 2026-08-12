/**
 * WEATHERLY DASHBOARD - UI MODULE
 * Handles DOM manipulation, element rendering, skeleton loading states, error alerts,
 * and hiding missing optional weather metrics.
 */

const UI = {
  // DOM Element Registry
  elements: {
    emptyState: document.getElementById('empty-state'),
    loadingState: document.getElementById('loading-state'),
    dashboardContent: document.getElementById('dashboard-content'),
    alertBanner: document.getElementById('alert-banner'),
    alertMessage: document.getElementById('alert-message'),
    alertClose: document.getElementById('alert-close'),
    
    // Controls
    themeToggleBtn: document.getElementById('theme-toggle'),
    sunIcon: document.querySelector('.sun-icon'),
    moonIcon: document.querySelector('.moon-icon'),
    unitCelsiusBtn: document.getElementById('unit-celsius'),
    unitFahrenheitBtn: document.getElementById('unit-fahrenheit'),

    // Search
    searchForm: document.getElementById('search-form'),
    searchInput: document.getElementById('city-input'),
    searchBtn: document.getElementById('search-btn'),
    clearInputBtn: document.getElementById('clear-input-btn'),
    locationBtn: document.getElementById('location-btn'),
    searchValidation: document.getElementById('search-validation'),
    recentContainer: document.getElementById('recent-searches-container'),
    recentChips: document.getElementById('recent-chips'),
    clearRecentBtn: document.getElementById('clear-recent-btn'),

    // Featured Weather Card
    cityName: document.getElementById('city-name'),
    countryBadge: document.getElementById('country-badge'),
    currentDate: document.getElementById('current-date'),
    currentTime: document.getElementById('current-time'),
    weatherIconWrapper: document.getElementById('weather-icon-wrapper'),
    currentTemp: document.getElementById('current-temp'),
    tempUnitSymbol: document.getElementById('temp-unit-symbol'),
    conditionText: document.getElementById('condition-text'),
    feelsLikeText: document.getElementById('feels-like-text'),
    feelsLikeVal: document.getElementById('feels-like-val'),

    // Highlights Details Cards
    cardHumidity: document.getElementById('detail-humidity-card'),
    valHumidity: document.getElementById('humidity-value'),
    cardWind: document.getElementById('detail-wind-card'),
    valWind: document.getElementById('wind-value'),
    subWind: document.getElementById('wind-dir-sub'),
    cardPressure: document.getElementById('detail-pressure-card'),
    valPressure: document.getElementById('pressure-value'),
    cardVisibility: document.getElementById('detail-visibility-card'),
    valVisibility: document.getElementById('visibility-value'),
    cardClouds: document.getElementById('detail-clouds-card'),
    valClouds: document.getElementById('clouds-value'),
    cardUV: document.getElementById('detail-uv-card'),
    valUV: document.getElementById('uv-value'),
    cardSun: document.getElementById('detail-sun-card'),
    valSunrise: document.getElementById('sunrise-value'),
    valSunset: document.getElementById('sunset-value'),
    cardRain: document.getElementById('detail-rain-card'),
    valRain: document.getElementById('rain-value'),

    // Forecast Containers
    forecastSection: document.getElementById('forecast-section'),
    hourlyContainer: document.getElementById('hourly-forecast-container'),
    hourlyGrid: document.getElementById('hourly-grid'),
    dailyContainer: document.getElementById('daily-forecast-container'),
    dailyGrid: document.getElementById('daily-grid')
  },

  showLoading() {
    this.clearError();
    this.elements.emptyState.classList.add('hidden');
    this.elements.dashboardContent.classList.add('hidden');
    this.elements.loadingState.classList.remove('hidden');
    this.elements.searchBtn.disabled = true;
    this.elements.locationBtn.disabled = true;
  },

  hideLoading() {
    this.elements.loadingState.classList.add('hidden');
    this.elements.searchBtn.disabled = false;
    this.elements.locationBtn.disabled = false;
  },

  showEmptyState() {
    this.elements.loadingState.classList.add('hidden');
    this.elements.dashboardContent.classList.add('hidden');
    this.elements.emptyState.classList.remove('hidden');
  },

  showError(message) {
    if (!message) return;
    this.elements.alertMessage.textContent = message;
    this.elements.alertBanner.classList.remove('hidden');
  },

  clearError() {
    this.elements.alertMessage.textContent = '';
    this.elements.alertBanner.classList.add('hidden');
  },

  showValidation(message) {
    this.elements.searchValidation.textContent = message;
    this.elements.searchValidation.classList.remove('hidden');
    this.elements.searchInput.setAttribute('aria-invalid', 'true');
  },

  clearValidation() {
    this.elements.searchValidation.textContent = '';
    this.elements.searchValidation.classList.add('hidden');
    this.elements.searchInput.removeAttribute('aria-invalid');
  },

  updateHeaderState(currentTheme, currentUnit) {
    document.documentElement.setAttribute('data-theme', currentTheme);
    if (currentTheme === 'dark') {
      this.elements.sunIcon.classList.remove('hidden');
      this.elements.moonIcon.classList.add('hidden');
    } else {
      this.elements.sunIcon.classList.add('hidden');
      this.elements.moonIcon.classList.remove('hidden');
    }

    if (currentUnit === 'F') {
      this.elements.unitFahrenheitBtn.classList.add('active');
      this.elements.unitFahrenheitBtn.setAttribute('aria-checked', 'true');
      this.elements.unitCelsiusBtn.classList.remove('active');
      this.elements.unitCelsiusBtn.setAttribute('aria-checked', 'false');
    } else {
      this.elements.unitCelsiusBtn.classList.add('active');
      this.elements.unitCelsiusBtn.setAttribute('aria-checked', 'true');
      this.elements.unitFahrenheitBtn.classList.remove('active');
      this.elements.unitFahrenheitBtn.setAttribute('aria-checked', 'false');
    }
  },

  /**
   * Renders main Current Weather Card.
   * @param {Object} data
   * @param {string} unitSymbol ('°C' or '°F')
   */
  renderCurrentWeather(data, unitSymbol) {
    if (!data) return;

    this.elements.emptyState.classList.add('hidden');
    this.elements.dashboardContent.classList.remove('hidden');

    this.elements.cityName.textContent = data.city || 'Unknown Location';
    
    if (data.country) {
      this.elements.countryBadge.textContent = data.country;
      this.elements.countryBadge.classList.remove('hidden');
    } else {
      this.elements.countryBadge.classList.add('hidden');
    }

    this.elements.currentDate.textContent = data.dateStr || Utils.formatDate(new Date());

    if (data.timeStr) {
      this.elements.currentTime.textContent = data.timeStr;
      this.elements.currentTime.classList.remove('hidden');
    } else {
      this.elements.currentTime.classList.add('hidden');
    }

    this.elements.weatherIconWrapper.innerHTML = Utils.getWeatherIconHtml(data.condition || '', data.iconUrl || '');
    this.elements.currentTemp.textContent = Utils.formatTemp(data.temp);
    this.elements.tempUnitSymbol.textContent = unitSymbol;
    this.elements.conditionText.textContent = data.condition || 'Weather Data';

    if (data.feelsLike !== undefined && data.feelsLike !== null) {
      this.elements.feelsLikeVal.textContent = `${Utils.formatTemp(data.feelsLike)}${unitSymbol}`;
      this.elements.feelsLikeText.classList.remove('hidden');
    } else {
      this.elements.feelsLikeText.classList.add('hidden');
    }
  },

  /**
   * Renders Weather Highlight detail cards.
   * Hides card gracefully if field is missing or null!
   * @param {Object} details
   */
  renderWeatherDetails(details = {}) {
    // 1. Humidity
    if (details.humidity !== undefined && details.humidity !== null) {
      this.elements.valHumidity.textContent = `${details.humidity}%`;
      this.elements.cardHumidity.classList.remove('hidden');
    } else {
      this.elements.cardHumidity.classList.add('hidden');
    }

    // 2. Wind
    if (details.windSpeed !== undefined && details.windSpeed !== null) {
      const speedUnit = details.windSpeedUnit || 'km/h';
      this.elements.valWind.textContent = `${details.windSpeed} ${speedUnit}`;
      if (details.windDir) {
        this.elements.subWind.textContent = details.windDir;
        this.elements.subWind.classList.remove('hidden');
      } else {
        this.elements.subWind.classList.add('hidden');
      }
      this.elements.cardWind.classList.remove('hidden');
    } else {
      this.elements.cardWind.classList.add('hidden');
    }

    // 3. Pressure
    if (details.pressure !== undefined && details.pressure !== null) {
      this.elements.valPressure.textContent = `${details.pressure} hPa`;
      this.elements.cardPressure.classList.remove('hidden');
    } else {
      this.elements.cardPressure.classList.add('hidden');
    }

    // 4. Visibility
    if (details.visibility !== undefined && details.visibility !== null) {
      this.elements.valVisibility.textContent = `${details.visibility} km`;
      this.elements.cardVisibility.classList.remove('hidden');
    } else {
      this.elements.cardVisibility.classList.add('hidden');
    }

    // 5. Cloud Cover
    if (details.clouds !== undefined && details.clouds !== null) {
      this.elements.valClouds.textContent = `${details.clouds}%`;
      this.elements.cardClouds.classList.remove('hidden');
    } else {
      this.elements.cardClouds.classList.add('hidden');
    }

    // 6. UV Index
    if (details.uvIndex !== undefined && details.uvIndex !== null) {
      this.elements.valUV.textContent = details.uvIndex;
      this.elements.cardUV.classList.remove('hidden');
    } else {
      this.elements.cardUV.classList.add('hidden');
    }

    // 7. Sunrise / Sunset
    if (details.sunrise || details.sunset) {
      this.elements.valSunrise.textContent = `🌅 ${details.sunrise || '--'}`;
      this.elements.valSunset.textContent = `🌇 ${details.sunset || '--'}`;
      this.elements.cardSun.classList.remove('hidden');
    } else {
      this.elements.cardSun.classList.add('hidden');
    }

    // 8. Precipitation
    if (details.precipitation !== undefined && details.precipitation !== null) {
      this.elements.valRain.textContent = `${details.precipitation} mm`;
      this.elements.cardRain.classList.remove('hidden');
    } else {
      this.elements.cardRain.classList.add('hidden');
    }
  },

  /**
   * Renders Hourly Forecast horizontal timeline.
   * @param {Array} hourlyList
   * @param {string} unitSymbol
   */
  renderHourlyForecast(hourlyList = [], unitSymbol) {
    if (!Array.isArray(hourlyList) || hourlyList.length === 0) {
      this.elements.hourlyContainer.classList.add('hidden');
      this._checkForecastVisibility();
      return;
    }

    this.elements.hourlyGrid.innerHTML = hourlyList.map(item => `
      <div class="hourly-card">
        <span class="hourly-time">${item.timeStr || '--'}</span>
        <div class="hourly-icon" aria-hidden="true">
          ${Utils.getWeatherIconHtml(item.condition || '', item.iconUrl || '')}
        </div>
        <span class="hourly-temp">${Utils.formatTemp(item.temp)}${unitSymbol}</span>
      </div>
    `).join('');

    this.elements.hourlyContainer.classList.remove('hidden');
    this.elements.forecastSection.classList.remove('hidden');
  },

  /**
   * Renders Daily Multi-Day Forecast grid.
   * @param {Array} dailyList
   * @param {string} unitSymbol
   */
  renderDailyForecast(dailyList = [], unitSymbol) {
    if (!Array.isArray(dailyList) || dailyList.length === 0) {
      this.elements.dailyContainer.classList.add('hidden');
      this._checkForecastVisibility();
      return;
    }

    this.elements.dailyGrid.innerHTML = dailyList.map(item => `
      <div class="daily-card">
        <span class="daily-day">${item.dayName || '--'}</span>
        <div class="daily-icon" aria-hidden="true">
          ${Utils.getWeatherIconHtml(item.condition || '', item.iconUrl || '')}
        </div>
        <span class="daily-condition">${item.condition || ''}</span>
        <div class="daily-temps">
          <span class="temp-max">${Utils.formatTemp(item.tempMax)}${unitSymbol}</span>
          ${item.tempMin !== undefined ? `<span class="temp-min">${Utils.formatTemp(item.tempMin)}${unitSymbol}</span>` : ''}
        </div>
        ${item.chanceOfRain ? `<span class="detail-subtext">💧 ${item.chanceOfRain}%</span>` : ''}
      </div>
    `).join('');

    this.elements.dailyContainer.classList.remove('hidden');
    this.elements.forecastSection.classList.remove('hidden');
  },

  _checkForecastVisibility() {
    const isHourlyHidden = this.elements.hourlyContainer.classList.contains('hidden');
    const isDailyHidden = this.elements.dailyContainer.classList.contains('hidden');

    if (isHourlyHidden && isDailyHidden) {
      this.elements.forecastSection.classList.add('hidden');
    }
  },

  renderRecentSearches(cities = [], onSelectCity) {
    if (!Array.isArray(cities) || cities.length === 0) {
      this.elements.recentContainer.classList.add('hidden');
      return;
    }

    this.elements.recentChips.innerHTML = '';
    cities.forEach(city => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.innerHTML = `<span>📍</span> <span>${city}</span>`;
      btn.addEventListener('click', () => onSelectCity(city));
      this.elements.recentChips.appendChild(btn);
    });

    this.elements.recentContainer.classList.remove('hidden');
  }
};
