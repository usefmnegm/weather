/**
 * WEATHERLY DASHBOARD - UTILITIES MODULE
 * Reusable helper functions for date/time formatting, unit conversions,
 * input sanitization, and WeatherAPI icon URL handling.
 */

const Utils = {
  /**
   * Trims whitespace and removes control characters.
   * @param {string} str
   * @returns {string}
   */
  sanitizeInput(str) {
    if (typeof str !== 'string') return '';
    return str.trim().replace(/[\r\n\t]/g, '');
  },

  /**
   * Formats a date string (e.g. "2026-08-12" or "2026-08-12 23:55") or epoch into human-readable date.
   * Example: "Wednesday, Aug 12"
   * @param {string|number} dateVal
   * @returns {string}
   */
  formatDate(dateVal) {
    try {
      if (!dateVal) return '';
      // Replace space with T if string format like "YYYY-MM-DD HH:mm"
      let date;
      if (typeof dateVal === 'number') {
        date = new Date(dateVal * 1000);
      } else {
        const formattedStr = dateVal.includes(' ') ? dateVal.replace(' ', 'T') : dateVal;
        date = new Date(formattedStr);
      }

      if (isNaN(date.getTime())) return String(dateVal);

      return date.toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return String(dateVal || '');
    }
  },

  /**
   * Formats time string (e.g. "2026-08-12 23:55") into "11:55 PM" or "23:55".
   * @param {string|number} dateVal
   * @returns {string}
   */
  formatTime(dateVal) {
    try {
      if (!dateVal) return '';
      let date;
      if (typeof dateVal === 'number') {
        date = new Date(dateVal * 1000);
      } else {
        const formattedStr = dateVal.includes(' ') ? dateVal.replace(' ', 'T') : dateVal;
        date = new Date(formattedStr);
      }

      if (isNaN(date.getTime())) {
        // If string is already "05:43 AM", return directly
        return String(dateVal);
      }

      return date.toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return String(dateVal || '');
    }
  },

  /**
   * Formats a raw numeric temperature value into a rounded integer string.
   * @param {number} temp
   * @returns {string}
   */
  formatTemp(temp) {
    if (temp === null || temp === undefined || isNaN(temp)) return '--';
    return Math.round(temp).toString();
  },

  /**
   * Normalizes WeatherAPI icon URLs (e.g. "//cdn.weatherapi.com/...") to "https://cdn.weatherapi.com/...".
   * @param {string} rawUrl
   * @returns {string}
   */
  getIconUrl(rawUrl = '') {
    if (!rawUrl) return '';
    if (rawUrl.startsWith('//')) {
      return `https:${rawUrl}`;
    }
    return rawUrl;
  },

  /**
   * Returns HTML string representing weather icon (using CDN image with SVG fallback).
   * @param {string} conditionText
   * @param {string} iconUrl
   * @returns {string} HTML markup string
   */
  getWeatherIconHtml(conditionText = '', iconUrl = '') {
    const cleanUrl = this.getIconUrl(iconUrl);
    if (cleanUrl) {
      return `<img src="${cleanUrl}" alt="${conditionText}" loading="lazy" class="weather-cdn-icon" />`;
    }

    // SVG Fallback if CDN icon missing
    return this.getWeatherSvgFallback(conditionText);
  },

  /**
   * Fallback SVG icons based on condition text.
   * @param {string} condition
   * @returns {string} SVG HTML string
   */
  getWeatherSvgFallback(condition = '') {
    const cond = condition.toLowerCase();

    if (cond.includes('clear') || cond.includes('sun')) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
    }
    if (cond.includes('cloud') || cond.includes('overcast')) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path></svg>`;
    }
    if (cond.includes('rain') || cond.includes('drizzle')) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"></path><path d="M8 19v2"></path><path d="M12 18v2"></path><path d="M16 19v2"></path></svg>`;
    }
    if (cond.includes('thunder') || cond.includes('storm')) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9"></path><polyline points="13 11 9 17 15 17 11 23"></polyline></svg>`;
    }
    if (cond.includes('snow') || cond.includes('ice') || cond.includes('blizzard')) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="22"></line><line x1="20" y1="12" x2="4" y2="12"></line><line x1="17.66" y1="4.93" x2="6.34" y2="16.25"></line><line x1="6.34" y1="4.93" x2="17.66" y2="16.25"></line></svg>`;
    }
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path></svg>`;
  }
};
