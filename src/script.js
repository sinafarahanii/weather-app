let WEATHER_API_KEY = "65425bf7b7526191b8a323c72115d8ac";
let tempCelsius = null;
let locationInitFlag = 0;

function showCurrentTime(timestamp) {
    const time = new Date(timestamp);
    let hrs = time.getHours();
    let mins = time.getMinutes();
    if (hrs < 10) hrs = `0${hrs}`;
    if (mins < 10) mins = `0${mins}`;
    document.querySelector("#app-updated").innerHTML = `${hrs}:${mins}`;
}

function formatSystemDate() {
    const now = new Date();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    document.querySelector("#app-date-display").innerHTML = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    let hrs = now.getHours();
    let mins = now.getMinutes();
    if (hrs < 10) hrs = `0${hrs}`;
    if (mins < 10) mins = `0${mins}`;
    document.querySelector(".app-clock").innerHTML = `${hrs}:${mins} ${weekdays[now.getDay()]}`;
}

function fetchForecastData(response) {
    for (let k = 1; k < 6; k++) {
        document.querySelector(`.no${k} .max`).innerHTML = Math.round(response.data.list[k].temp.max);
        document.querySelector(`.no${k} .min`).innerHTML = Math.round(response.data.list[k].temp.min);
        let forecastIcon = document.querySelector(`.no${k} img`);
        forecastIcon.setAttribute("src", `images/small/${response.data.list[k].weather[0].icon}.svg`);
        forecastIcon.setAttribute("alt", response.data.list[k].weather[0].description);
    }
}

function renderForecastBoxes() {
    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let today = new Date();
    let currentDay = today.getDay();
    let layout = document.querySelector(".app-forecast");
    layout.innerHTML = `<div class="col-1 col-md-1"></div>`;

    let colSize = 5;

    for (let idx = 1; idx < 6; idx++) {
        if (idx === 3 || idx === 5) {
            layout.innerHTML += `<div class="col-1 col-md-auto no-gutters "></div><div class="col-1 col-md-auto no-gutters"></div>`;
        }
        if (idx === 5) {
            colSize = 10;
        }
        layout.innerHTML += `
      <div class="col-${colSize} col-md-2">
        <div class="card no${idx}" style="width: 100%;">
          <img class="card-img-top" src="images/small/10d.svg" alt="loading" />
          <div>
            <p class="card-text">${weekdays[(currentDay + idx) % 7]}</p>
          </div>
          <h7 class="card-text"><span class="max"></span>° / <span class="min"></span>°</h7>
        </div>
      </div>`;
    }
}

function retrieveCityWeather(response) {
    if (response.data.name === "") {
        if (locationInitFlag === 1) {
            alert("Feature unavailable in your region. Please enter your city manually.");
        }
        return;
    }

    document.querySelector(".app-location-name").innerHTML = response.data.name;
    document.getElementById("app-country").innerHTML = response.data.sys.country || "";
    document.querySelector("#app-temp-unit").innerHTML = "°C";
    document.querySelector("#app-temp").innerHTML = Math.round(response.data.main.temp);
    tempCelsius = Math.round(response.data.main.temp);
    document.querySelector(".app-weather-main").innerHTML = response.data.weather[0].description;
    document.querySelector(".app-humidity").innerHTML = `<strong>Humidity :</strong> ${response.data.main.humidity}%`;
    document.querySelector(".app-wind").innerHTML = `<strong>Wind:</strong> ${response.data.wind.speed}m/s`;
    document.querySelector("#app-feels-value").innerHTML = Math.round(response.data.main.feels_like);

    showCurrentTime(response.data.dt * 1000);

    const weatherImg = document.querySelector(".app-weather-image");
    weatherImg.setAttribute("src", `images/big/${response.data.weather[0].icon}.svg`);
    weatherImg.setAttribute("alt", response.data.weather[0].description);

    const forecastEndpoint = `https://api.openweathermap.org/data/2.5/forecast/daily?lat=${response.data.coord.lat}&lon=${response.data.coord.lon}&cnt=7&appid=${WEATHER_API_KEY}&units=metric`;
    axios.get(forecastEndpoint).then(fetchForecastData);

    const oneCallURL = `https://api.openweathermap.org/data/2.5/forecast/hourly?lat=${response.data.coord.lat}&lon=${response.data.coord.lon}&appid=${WEATHER_API_KEY}&cnt=48&units=metric`;
    axios.get(oneCallURL).then(fetchHourlyWeather);
}

function getCurrentWeather(pos) {
    let apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&appid=${apiKey}&units=metric`;
    console.log(pos.coords)
    axios.get(apiUrl).then(retrieveCityWeather);
}

function loadCityWeather(cityInput) {
    const cityApi = `https://api.openweathermap.org/data/2.5/weather?q=${cityInput}&appid=${WEATHER_API_KEY}&units=metric`;
    axios.get(cityApi).then(retrieveCityWeather);
}

function onSearchSubmit(event) {
    event.preventDefault();
    const inputVal = document.querySelector("#app-search-input").value.trim();
    document.querySelector("#app-search-input").value = "";
    loadCityWeather(inputVal);
}

function useGeolocation(event) {
    event.preventDefault();
    locationInitFlag = 1;

    navigator.geolocation.getCurrentPosition(
        getCurrentWeather,
        handleError,
        {enableHighAccuracy: true}
    );
}
function handleError(error){
    //Handle Errors
    switch(error.code) {
        case error.PERMISSION_DENIED:
            alert("User denied the request for Geolocation.");
            break;
        case error.POSITION_UNAVAILABLE:
            alert("Location information is unavailable.");
            break;
        case error.TIMEOUT:
            alert("The request to get user location timed out.");
            break;
        case error.UNKNOWN_ERROR:
            alert("An unknown error occurred.");
            break;
    }
}

function fetchHourlyWeather(response) {
    const hourlyData = response.data.list;
    const now = new Date();
    const today = now.getDate();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);

    let hourlyToday = [];
    let hourlyTomorrow = [];

    hourlyData.forEach(hourEntry => {
        const entryDate = new Date(hourEntry.dt * 1000);
        if (entryDate.getDate() === today) {
            hourlyToday.push(hourEntry);
        } else if (entryDate.getDate() === tomorrow.getDate()) {
            hourlyTomorrow.push(hourEntry);
        }
    });

    renderHourlyToday(hourlyToday);
    renderHourlyTomorrow(hourlyTomorrow);
}

function renderHourlyToday(data) {
    let container = document.getElementById("app-hourly-today");
    let html = `<h3>Today's Hourly Forecast</h3><div class="hourly-container">`;
    data.forEach(entry => {
        let time = new Date(entry.dt * 1000);
        let hrs = time.getHours();
        if (hrs < 10) hrs = `0${hrs}`;
        html += `<div class="hour-block">
                <p class="hour-time">${hrs}:00</p>
                <img src="images/small/${entry.weather[0].icon}.svg" alt="${entry.weather[0].description}" class="hour-icon">
                <p class="hour-temp">${Math.round(entry.main.temp)}°</p>
             </div>`;
    });
    html += `</div>`;
    container.innerHTML = html;
}

function renderHourlyTomorrow(data) {
    let container = document.getElementById("app-hourly-tomorrow");
    let html = `<h3>Tomorrow's Hourly Forecast</h3><div class="hourly-container">`;
    data.forEach(entry => {
        let time = new Date(entry.dt * 1000);
        let hrs = time.getHours();
        if (hrs < 10) hrs = `0${hrs}`;
        html += `<div class="hour-block">
                <p class="hour-time">${hrs}:00</p>
                <img src="images/small/${entry.weather[0].icon}.svg" alt="${entry.weather[0].description}" class="hour-icon">
                <p class="hour-temp">${Math.round(entry.main.temp)}°</p>
             </div>`;
    });
    html += `</div>`;
    container.innerHTML = html;
}

function toggleTomorrowDropdown() {
    const container = document.getElementById("app-hourly-tomorrow");
    if (container.style.display === "none" || container.style.display === "") {
        container.style.display = "block";
    } else {
        container.style.display = "none";
    }
}

formatSystemDate();
renderForecastBoxes();
loadCityWeather("tehran");
navigator.geolocation.getCurrentPosition(getCurrentWeather)

document.querySelector("#app-search-form").addEventListener("submit", onSearchSubmit);
document.querySelector("#app-geolocation-btn").addEventListener("click", useGeolocation);
document.querySelector("#app-toggle-tomorrow").addEventListener("click", toggleTomorrowDropdown);
document.getElementById("app-province-submit").addEventListener("click", () => {
    const selectedCity = document.getElementById("app-province-select").value;
    loadCityWeather(selectedCity);
});