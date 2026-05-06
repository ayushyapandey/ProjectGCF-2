// =============================================
// SkyCast — Weather & Air Quality Dashboard
// Steps 4–13: Search, Fetch, Display, AQI, UX
// =============================================

// ⚠️ REPLACE THIS with your own OpenWeatherMap API key
// Get one free at: https://openweathermap.org/api
const API_KEY = '2570a891826d2c68137e86982ecb4613';
const WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';
const AQI_URL = 'https://api.openweathermap.org/data/2.5/air_pollution';

// --- DOM Elements ---
const cityInput     = document.getElementById('city-input');
const searchBtn     = document.getElementById('search-btn');
const statusMsg     = document.getElementById('status-message');
const resultsBox    = document.getElementById('results-container');
const cityNameEl    = document.getElementById('city-name');
const weatherDescEl = document.getElementById('weather-description');
const weatherIconEl = document.getElementById('weather-icon');
const tempEl        = document.getElementById('temperature');
const feelsLikeEl   = document.getElementById('feels-like');
const humidityEl    = document.getElementById('humidity');
const windSpeedEl   = document.getElementById('wind-speed');
const pressureEl    = document.getElementById('pressure');
const visibilityEl  = document.getElementById('visibility');
const aqiValueEl    = document.getElementById('aqi-value');
const aqiBadgeEl    = document.getElementById('aqi-badge');

// ===========================================
// STEP 4 — Search Function (event listeners)
// ===========================================

searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleSearch();
});

function handleSearch() {
  const city = cityInput.value.trim(); // trim to prevent API errors
  if (!city) {
    showStatus('Please enter a city name.', 'error');
    return;
  }
  fetchWeather(city);
}

// ===========================================
// STEP 5 — First API Call (Weather Data)
// ===========================================

async function fetchWeather(city) {
  // STEP 11 — Loading State
  showStatus('Fetching weather data', 'loading');
  setButtonLoading(true);
  hideResults();

  try {
    const url = `${WEATHER_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
    const response = await fetch(url);

    // STEP 6 — Error Handling
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('City not found. Please check the spelling and try again.');
      } else if (response.status === 401) {
        throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
      } else {
        throw new Error(`Weather API error (${response.status}). Please try again.`);
      }
    }

    const data = await response.json();
    console.log('Weather data:', data); // Step 5: console.log first

    // STEP 7 — Show Weather Data on Screen
    displayWeather(data);

    // STEP 8 — Extract Coordinates for AQI
    const { lat, lon } = data.coord;
    console.log('Coordinates:', lat, lon); // verify before using

    // STEP 9 — Second API Call (AQI)
    await fetchAQI(lat, lon);

    // STEP 12 — Dynamic Background
    setDynamicBackground(data.weather[0].main);

    hideStatus();
  } catch (error) {
    console.error('Fetch error:', error);
    showStatus(error.message, 'error');
    hideResults();
  } finally {
    setButtonLoading(false);
  }
}

// ===========================================
// STEP 7 — Display Weather Data
// ===========================================

function displayWeather(data) {
  const { name } = data;
  const { temp, feels_like, humidity, pressure } = data.main;
  const { speed } = data.wind;
  const { description, icon } = data.weather[0];
  const visibility = data.visibility;

  cityNameEl.textContent = name;
  weatherDescEl.textContent = description;
  weatherIconEl.src = `https://openweathermap.org/img/wn/${icon}@4x.png`;
  weatherIconEl.alt = description;
  tempEl.textContent = Math.round(temp);
  feelsLikeEl.textContent = `${Math.round(feels_like)}°C`;
  humidityEl.textContent = `${humidity}%`;
  windSpeedEl.textContent = `${speed} m/s`;
  pressureEl.textContent = `${pressure} hPa`;
  visibilityEl.textContent = `${(visibility / 1000).toFixed(1)} km`;

  showResults();
}

// ===========================================
// STEP 9 — Fetch AQI Data
// ===========================================

async function fetchAQI(lat, lon) {
  try {
    const url = `${AQI_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('AQI data unavailable');
    }

    const data = await response.json();
    console.log('AQI data:', data);

    const aqiIndex = data.list[0].main.aqi; // 1-5 scale
    displayAQI(aqiIndex);
  } catch (error) {
    console.error('AQI error:', error);
    aqiValueEl.textContent = 'N/A';
    aqiBadgeEl.textContent = 'Unavailable';
    aqiBadgeEl.className = 'aqi-badge';
  }
}

// ===========================================
// STEP 10 — AQI Display Logic
// ===========================================

function displayAQI(index) {
  const levels = {
    1: { label: 'Good',      css: 'aqi-good' },
    2: { label: 'Fair',      css: 'aqi-fair' },
    3: { label: 'Moderate',  css: 'aqi-moderate' },
    4: { label: 'Poor',      css: 'aqi-poor' },
    5: { label: 'Hazardous', css: 'aqi-hazardous' },
  };

  const level = levels[index] || { label: 'Unknown', css: '' };
  aqiValueEl.textContent = index;
  aqiBadgeEl.textContent = level.label;
  aqiBadgeEl.className = `aqi-badge ${level.css}`;
}

// ===========================================
// STEP 11 — Loading State Helpers
// ===========================================

function showStatus(message, type) {
  statusMsg.textContent = message;
  statusMsg.className = `status-message ${type}`;
  if (type === 'loading') {
    statusMsg.classList.add('loading-dots');
  }
}

function hideStatus() {
  statusMsg.className = 'status-message hidden';
}

function setButtonLoading(loading) {
  searchBtn.disabled = loading;
  const btnText = searchBtn.querySelector('.btn-text');
  if (btnText) {
    btnText.textContent = loading ? 'Loading…' : 'Search';
  }
}

function showResults() {
  resultsBox.classList.remove('hidden');
}

function hideResults() {
  resultsBox.classList.add('hidden');
}

// ===========================================
// STEP 12 — Dynamic Background
// ===========================================

function setDynamicBackground(weatherMain) {
  // Remove all weather classes from body
  const classes = [
    'weather-clear', 'weather-clouds', 'weather-rain',
    'weather-drizzle', 'weather-thunderstorm', 'weather-snow',
    'weather-mist', 'weather-haze', 'weather-fog', 'weather-smoke'
  ];
  document.body.classList.remove(...classes);

  // Map weather condition to CSS class
  const key = weatherMain.toLowerCase();
  const classMap = {
    clear:        'weather-clear',
    clouds:       'weather-clouds',
    rain:         'weather-rain',
    drizzle:      'weather-drizzle',
    thunderstorm: 'weather-thunderstorm',
    snow:         'weather-snow',
    mist:         'weather-mist',
    haze:         'weather-haze',
    fog:          'weather-fog',
    smoke:        'weather-smoke',
  };

  const bgClass = classMap[key] || 'weather-clear';
  document.body.classList.add(bgClass);
}
