// Weather App - Main Application
class WeatherApp {
  constructor() {
    this.apiKey = localStorage.getItem("openweather_api_key") || ""
    this.pinnedLocations = JSON.parse(localStorage.getItem("pinned_locations")) || []
    this.currentWeatherData = null

    this.init()
  }

  init() {
    this.cacheElements()
    this.bindEvents()
    this.checkApiKey()
    this.renderPinnedLocations()
    this.createParticles()
  }

  cacheElements() {
    this.searchInput = document.getElementById("searchInput")
    this.searchBtn = document.getElementById("searchBtn")
    this.cityName = document.getElementById("cityName")
    this.weatherDescription = document.getElementById("weatherDescription")
    this.temperature = document.getElementById("temperature")
    this.feelsLike = document.getElementById("feelsLike")
    this.humidity = document.getElementById("humidity")
    this.wind = document.getElementById("wind")
    this.pressure = document.getElementById("pressure")
    this.weatherIcon = document.getElementById("weatherIcon")
    this.weatherAlert = document.getElementById("weatherAlert")
    this.alertText = document.getElementById("alertText")
    this.pinBtn = document.getElementById("pinBtn")
    this.pinnedLocationsContainer = document.getElementById("pinnedLocations")
    this.apiModal = document.getElementById("apiModal")
    this.apiKeyInput = document.getElementById("apiKeyInput")
    this.saveApiKeyBtn = document.getElementById("saveApiKey")
    this.currentWeatherCard = document.getElementById("currentWeather")
    this.particlesContainer = document.getElementById("particles")
  }

  bindEvents() {
    this.searchBtn.addEventListener("click", () => this.searchWeather())
    this.searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.searchWeather()
    })
    this.pinBtn.addEventListener("click", () => this.togglePin())
    this.saveApiKeyBtn.addEventListener("click", () => this.saveApiKey())
  }

  checkApiKey() {
    if (!this.apiKey) {
      this.apiModal.classList.remove("hidden")
    } else {
      this.loadDefaultCity()
    }
  }

  saveApiKey() {
    const key = this.apiKeyInput.value.trim()
    if (key) {
      this.apiKey = key
      localStorage.setItem("openweather_api_key", key)
      this.apiModal.classList.add("hidden")
      this.loadDefaultCity()
    }
  }

  async loadDefaultCity() {
    // Try to get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          await this.fetchWeatherByCoords(latitude, longitude)
        },
        () => {
          // If geolocation fails, load a default city
          this.fetchWeather("Madrid")
        },
      )
    } else {
      this.fetchWeather("Madrid")
    }
  }

  async searchWeather() {
    const city = this.searchInput.value.trim()
    if (city) {
      await this.fetchWeather(city)
      this.searchInput.value = ""
    }
  }

  async fetchWeather(city) {
    try {
      this.currentWeatherCard.classList.add("loading")

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric&lang=es`,
      )

      if (!response.ok) {
        throw new Error("Ciudad no encontrada")
      }

      const data = await response.json()
      this.currentWeatherData = data
      this.updateUI(data)
      this.updateTheme(data.weather[0].main, data.weather[0].icon)
      this.checkForAlerts(data)
      this.updatePinButton()
    } catch (error) {
      alert(error.message)
    } finally {
      this.currentWeatherCard.classList.remove("loading")
    }
  }

  async fetchWeatherByCoords(lat, lon) {
    try {
      this.currentWeatherCard.classList.add("loading")

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric&lang=es`,
      )

      if (!response.ok) {
        throw new Error("No se pudo obtener el clima")
      }

      const data = await response.json()
      this.currentWeatherData = data
      this.updateUI(data)
      this.updateTheme(data.weather[0].main, data.weather[0].icon)
      this.checkForAlerts(data)
      this.updatePinButton()
    } catch (error) {
      this.fetchWeather("Madrid")
    } finally {
      this.currentWeatherCard.classList.remove("loading")
    }
  }

  updateUI(data) {
    this.cityName.textContent = `${data.name}, ${data.sys.country}`
    this.weatherDescription.textContent = data.weather[0].description
    this.temperature.textContent = Math.round(data.main.temp)
    this.feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`
    this.humidity.textContent = `${data.main.humidity}%`
    this.wind.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`
    this.pressure.textContent = `${data.main.pressure} hPa`

    this.updateWeatherIcon(data.weather[0].main, data.weather[0].icon)
  }

  updateWeatherIcon(weatherMain, iconCode) {
    const isNight = iconCode.includes("n")
    const icons = {
      Clear: isNight ? this.getMoonIcon() : this.getSunIcon(),
      Clouds: this.getCloudIcon(),
      Rain: this.getRainIcon(),
      Drizzle: this.getRainIcon(),
      Thunderstorm: this.getThunderstormIcon(),
      Snow: this.getSnowIcon(),
      Mist: this.getMistIcon(),
      Fog: this.getMistIcon(),
      Haze: this.getMistIcon(),
    }

    this.weatherIcon.innerHTML = icons[weatherMain] || this.getSunIcon()
  }

  getSunIcon() {
    return `<svg viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="12" r="5"/>
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" stroke-width="2" fill="none"/>
        </svg>`
  }

  getMoonIcon() {
    return `<svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>`
  }

  getCloudIcon() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>
        </svg>`
  }

  getRainIcon() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M16 13v8M8 13v8M12 15v8"/>
            <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" fill="currentColor" opacity="0.3"/>
        </svg>`
  }

  getThunderstormIcon() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" fill="currentColor" opacity="0.3"/>
            <path d="M13 11l-4 6h6l-4 6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`
  }

  getSnowIcon() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" fill="currentColor" opacity="0.3"/>
            <circle cx="8" cy="16" r="1" fill="currentColor"/>
            <circle cx="12" cy="18" r="1" fill="currentColor"/>
            <circle cx="16" cy="16" r="1" fill="currentColor"/>
        </svg>`
  }

  getMistIcon() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 8h14M3 12h18M7 16h10"/>
        </svg>`
  }

  updateTheme(weatherMain, iconCode) {
    const body = document.body
    const isNight = iconCode.includes("n")

    // Remove all weather classes
    body.className = ""

    if (isNight) {
      body.classList.add("weather-night")
    } else {
      const themeMap = {
        Clear: "weather-clear",
        Clouds: "weather-clouds",
        Rain: "weather-rain",
        Drizzle: "weather-rain",
        Thunderstorm: "weather-thunderstorm",
        Snow: "weather-snow",
        Mist: "weather-mist",
        Fog: "weather-mist",
        Haze: "weather-mist",
      }

      body.classList.add(themeMap[weatherMain] || "weather-clear")
    }

    // Update particles based on weather
    this.updateParticles(weatherMain)
  }

  checkForAlerts(data) {
    // Check for extreme conditions
    const temp = data.main.temp
    const wind = data.wind.speed * 3.6 // Convert to km/h
    const weather = data.weather[0].main

    let alertMessage = null

    if (temp > 35) {
      alertMessage = "Alerta de calor extremo. Manténgase hidratado."
    } else if (temp < 0) {
      alertMessage = "Temperaturas bajo cero. Precaución con el hielo."
    } else if (wind > 60) {
      alertMessage = "Vientos fuertes en la zona. Precaución al aire libre."
    } else if (weather === "Thunderstorm") {
      alertMessage = "Tormentas eléctricas en la zona. Busque refugio."
    } else if (weather === "Snow") {
      alertMessage = "Nevadas en la zona. Precaución en carreteras."
    }

    if (alertMessage) {
      this.weatherAlert.classList.remove("hidden")
      this.alertText.textContent = alertMessage
    } else {
      this.weatherAlert.classList.add("hidden")
    }
  }

  // Pinned locations management
  togglePin() {
    if (!this.currentWeatherData) return

    const cityId = this.currentWeatherData.id
    const isPinned = this.pinnedLocations.some((loc) => loc.id === cityId)

    if (isPinned) {
      this.pinnedLocations = this.pinnedLocations.filter((loc) => loc.id !== cityId)
    } else {
      if (this.pinnedLocations.length >= 6) {
        alert("Máximo 6 ubicaciones ancladas")
        return
      }
      this.pinnedLocations.push({
        id: cityId,
        name: this.currentWeatherData.name,
        country: this.currentWeatherData.sys.country,
      })
    }

    localStorage.setItem("pinned_locations", JSON.stringify(this.pinnedLocations))
    this.updatePinButton()
    this.renderPinnedLocations()
  }

  updatePinButton() {
    if (!this.currentWeatherData) return

    const isPinned = this.pinnedLocations.some((loc) => loc.id === this.currentWeatherData.id)

    this.pinBtn.classList.toggle("pinned", isPinned)
  }

  async renderPinnedLocations() {
    if (this.pinnedLocations.length === 0) {
      this.pinnedLocationsContainer.innerHTML = `
                <div class="empty-pinned">
                    <p>No hay ubicaciones ancladas</p>
                    <span>Busca una ciudad y haz clic en el icono de ancla para guardarla</span>
                </div>
            `
      return
    }

    this.pinnedLocationsContainer.innerHTML = ""

    for (const location of this.pinnedLocations) {
      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?id=${location.id}&appid=${this.apiKey}&units=metric&lang=es`,
        )

        if (response.ok) {
          const data = await response.json()
          this.createPinnedCard(data)
        }
      } catch (error) {
        console.error("Error fetching pinned location:", error)
      }
    }
  }

  createPinnedCard(data) {
    const card = document.createElement("div")
    card.className = "pinned-card"
    card.innerHTML = `
            <div class="pinned-card-header">
                <div>
                    <div class="pinned-card-city">${data.name}</div>
                    <div class="pinned-card-country">${data.sys.country}</div>
                </div>
                <button class="remove-pinned" data-id="${data.id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"/>
                        <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                </button>
            </div>
            <div class="pinned-card-body">
                <div class="pinned-temp">${Math.round(data.main.temp)}°</div>
                <div class="pinned-icon">${this.getSmallWeatherIcon(data.weather[0].main)}</div>
            </div>
            <div class="pinned-description">${data.weather[0].description}</div>
        `

    // Click to load this city
    card.addEventListener("click", (e) => {
      if (!e.target.closest(".remove-pinned")) {
        this.fetchWeather(data.name)
      }
    })

    // Remove button
    card.querySelector(".remove-pinned").addEventListener("click", (e) => {
      e.stopPropagation()
      this.removePinnedLocation(data.id)
    })

    this.pinnedLocationsContainer.appendChild(card)
  }

  getSmallWeatherIcon(weatherMain) {
    const icons = {
      Clear: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" stroke-width="2" fill="none"/></svg>`,
      Clouds: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`,
      Rain: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 13v8M8 13v8M12 15v8"/><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`,
      Thunderstorm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><path d="M13 11l-4 6h6l-4 6"/></svg>`,
      Snow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`,
      Mist: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 8h14M3 12h18M7 16h10"/></svg>`,
    }
    return icons[weatherMain] || icons.Clear
  }

  removePinnedLocation(id) {
    this.pinnedLocations = this.pinnedLocations.filter((loc) => loc.id !== id)
    localStorage.setItem("pinned_locations", JSON.stringify(this.pinnedLocations))
    this.updatePinButton()
    this.renderPinnedLocations()
  }

  // Particle animations
  createParticles() {
    const particleCount = 30

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement("div")
      particle.className = "particle"
      particle.style.left = `${Math.random() * 100}%`
      particle.style.top = `${Math.random() * 100}%`
      particle.style.width = `${Math.random() * 10 + 5}px`
      particle.style.height = particle.style.width
      particle.style.animationDelay = `${Math.random() * 15}s`
      particle.style.animationDuration = `${Math.random() * 10 + 10}s`
      this.particlesContainer.appendChild(particle)
    }
  }

  updateParticles(weatherMain) {
    const particles = this.particlesContainer.querySelectorAll(".particle")

    particles.forEach((particle) => {
      particle.classList.remove("rain", "snow")

      if (weatherMain === "Rain" || weatherMain === "Drizzle") {
        particle.classList.add("rain")
      } else if (weatherMain === "Snow") {
        particle.classList.add("snow")
      }
    })
  }
}

// Initialize the app when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  new WeatherApp()
})
