import { useState } from 'react'
import './App.css'

function App() {
  const [city, setCity] = useState("")
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  async function getWeather() {
    if (city === "") return
    setLoading(true)
    setError("")
    setWeather(null)

    try {
      // Step 1: City → Coordinates
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
      )
      const geoData = await geoRes.json()

      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found! 😢")
        setLoading(false)
        return
      }

      const { latitude, longitude, name, country } = geoData.results[0]

      // Step 2: Coordinates → Weather
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
      )
      const weatherData = await weatherRes.json()
      const current = weatherData.current

      setWeather({
        name,
        country,
        temp: Math.round(current.temperature_2m),
        humidity: current.relative_humidity_2m,
        wind: current.wind_speed_10m,
        description: getDescription(current.weather_code),
      })
    } catch (err) {
      setError("Something went wrong! 😢")
    }

    setLoading(false)
  }

  function getDescription(code) {
    if (code === 0) return "Clear sky ☀️"
    if (code <= 2) return "Partly cloudy ⛅"
    if (code === 3) return "Overcast ☁️"
    if (code <= 49) return "Foggy 🌫️"
    if (code <= 69) return "Rainy 🌧️"
    if (code <= 79) return "Snowy ❄️"
    if (code <= 99) return "Thunderstorm ⛈️"
    return "Unknown"
  }

  return (
    <div className="container">
      <h1>Weather App 🌤️</h1>

      <div className="input-box">
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={getWeather}>Search 🔍</button>
      </div>

      {loading && <p style={{ color: "white" }}>Loading... ⏳</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {weather && (
        <div className="task-item" style={{ flexDirection: "column", gap: "10px" }}>
          <h2 style={{ color: "yellow" }}>
            {weather.name}, {weather.country}
          </h2>
          <p style={{ color: "white", fontSize: "48px", fontWeight: "700" }}>
            {weather.temp}°C
          </p>
          <p style={{ color: "lightgray", textTransform: "capitalize" }}>
            {weather.description}
          </p>
          <div style={{ display: "flex", gap: "20px" }}>
            <p style={{ color: "lightblue" }}>💧 Humidity: {weather.humidity}%</p>
            <p style={{ color: "lightgreen" }}>💨 Wind: {weather.wind} m/s</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App