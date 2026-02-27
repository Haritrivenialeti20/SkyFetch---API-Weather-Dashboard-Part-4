const API_KEY = 'your_api_key_here'; // Replace with your actual API key

class WeatherApp {
  constructor() {
    this.recentSearches = [];
    this.lastCity = '';
    this.cityInput = document.getElementById('city-input');
    this.searchBtn = document.getElementById('search-btn');
    this.currentWeatherDiv = document.getElementById('current-weather');
    this.forecastDiv = document.getElementById('forecast');
    this.recentSearchesList = document.getElementById('recent-searches-list');
    this.clearHistoryBtn = document.getElementById('clear-history-btn');
    this.init();
  }

  init() {
    this.loadRecentSearches();
    this.loadLastCity();
    this.searchBtn.addEventListener('click', () => this.getWeather());
    this.cityInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.getWeather();
    });
    this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
    if (this.lastCity) {
      this.getWeather(this.lastCity);
    } else {
      this.showWelcome();
    }
  }

  async getWeather(city = this.cityInput.value.trim()) {
    if (!city) return;
    try {
      const currentResponse = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`);
      const currentData = await currentResponse.json();
      if (currentData.cod !== 200) throw new Error(currentData.message);

      const forecastResponse = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`);
      const forecastData = await forecastResponse.json();

      this.displayWeather(currentData);
      this.displayForecast(forecastData);
      this.saveRecentSearch(city);
      this.lastCity = city;
      localStorage.setItem('lastCity', city);
    } catch (error) {
      alert('Error fetching weather data: ' + error.message);
    }
  }

  displayWeather(data) {
    this.currentWeatherDiv.innerHTML = `
      <h2>${data.name}</h2>
      <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" alt="${data.weather[0].description}">
      <p>${data.weather[0].description}</p>
      <p>Temperature: ${data.main.temp}°C</p>
      <p>Humidity: ${data.main.humidity}%</p>
      <p>Wind Speed: ${data.wind.speed} m/s</p>
    `;
  }

  displayForecast(data) {
    const dailyForecasts = data.list.filter(item => item.dt_txt.includes('12:00:00')).slice(0, 5);
    this.forecastDiv.innerHTML = '<h3>5-Day Forecast</h3>';
    dailyForecasts.forEach(day => {
      const date = new Date(day.dt * 1000);
      this.forecastDiv.innerHTML += `
        <div class="forecast-day">
          <p>${date.toDateString()}</p>
          <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="${day.weather[0].description}">
          <p>${day.weather[0].description}</p>
          <p>${day.main.temp}°C</p>
        </div>
      `;
    });
  }

  showWelcome() {
    this.currentWeatherDiv.innerHTML = '<p>Welcome to SkyFetch! Search for a city to get the latest weather information.</p>';
  }

  loadRecentSearches() {
    const searches = localStorage.getItem('recentSearches');
    if (searches) {
      this.recentSearches = JSON.parse(searches);
      this.displayRecentSearches();
    }
  }

  saveRecentSearch(city) {
    const titleCaseCity = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();
    this.recentSearches = this.recentSearches.filter(s => s !== titleCaseCity);
    this.recentSearches.unshift(titleCaseCity);
    if (this.recentSearches.length > 5) this.recentSearches.pop();
    localStorage.setItem('recentSearches', JSON.stringify(this.recentSearches));
    this.displayRecentSearches();
  }

  displayRecentSearches() {
    this.recentSearchesList.innerHTML = '';
    this.recentSearches.forEach(city => {
      const btn = document.createElement('button');
      btn.className = 'recent-search-btn';
      btn.textContent = city;
      btn.addEventListener('click', () => this.getWeather(city));
      this.recentSearchesList.appendChild(btn);
    });
  }

  loadLastCity() {
    this.lastCity = localStorage.getItem('lastCity') || '';
  }

  clearHistory() {
    this.recentSearches = [];
    localStorage.removeItem('recentSearches');
    localStorage.removeItem('lastCity');
    this.displayRecentSearches();
    this.showWelcome();
  }
}

new WeatherApp();
