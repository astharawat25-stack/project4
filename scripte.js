
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherSection = document.getElementById("weatherSection");

// Convert weather codes into descriptions and icons
function getWeatherInfo(code) {

    const weather = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return weather[code] || ["Unknown Weather", "🌡️"];
}


// Fetch city coordinates using geocoding API
async function getCityCoordinates(city) {

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found! Please enter a valid city.");
    }

    return data.results[0];
}


// Fetch weather data
async function getWeather(latitude, longitude) {

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data.");
    }

    return await response.json();
}


// Display current weather
function displayCurrentWeather(city, data) {

    const current = data.current;
    const weatherInfo = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
        `${city.name}, ${city.country}`;

    document.getElementById("currentDate").textContent =
        new Date(current.time).toLocaleString();

    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    document.getElementById("weatherIcon").textContent =
        weatherInfo[1];

    document.getElementById("weatherCondition").textContent =
        weatherInfo[0];

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("wind").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("feelsLike").textContent =
        `${Math.round(current.apparent_temperature)}°C`;
}


// Display 5-day forecast dynamically
function displayForecast(data) {

    const forecastContainer = document.getElementById("forecast");

    forecastContainer.innerHTML = "";

    for (let i = 0; i < data.daily.time.length; i++) {

        const date = new Date(data.daily.time[i] + "T12:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const weatherInfo = getWeatherInfo(
            data.daily.weather_code[i]
        );

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${day}</h3>
            <span>${weatherInfo[1]}</span>
            <p>${weatherInfo[0]}</p>
            <p>
                ${Math.round(data.daily.temperature_2m_max[i])}° /
                ${Math.round(data.daily.temperature_2m_min[i])}°
            </p>
            <small>Max / Min</small>
        `;

        forecastContainer.appendChild(card);
    }
}


// Main search function
async function searchWeather() {

    const city = cityInput.value.trim();

    // Input validation
    if (city === "") {
        message.textContent = "Please enter a city name!";
        weatherSection.classList.add("hidden");
        return;
    }

    try {

        message.textContent = "Loading weather data...";
        weatherSection.classList.add("hidden");
        searchBtn.disabled = true;

        // Get city coordinates
        const cityData = await getCityCoordinates(city);

        // Get weather information
        const weatherData = await getWeather(
            cityData.latitude,
            cityData.longitude
        );

        // Display weather
        displayCurrentWeather(cityData, weatherData);
        displayForecast(weatherData);

        weatherSection.classList.remove("hidden");
        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;
        weatherSection.classList.add("hidden");

    } finally {

        searchBtn.disabled = false;

    }
}


// Button click event
searchBtn.addEventListener("click", searchWeather);


// Search using Enter key
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchWeather();
    }

});


// Default city when website opens
cityInput.value = "Delhi";
searchWeather();
