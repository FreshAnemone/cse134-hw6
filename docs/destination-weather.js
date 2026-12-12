
const UNITS_KEY = "hw6-weather-units";
const UNITS = ["fahrenheit", "celsius"];
const DEFAULT_UNITS = "fahrenheit";

const WEATHER = {
    0: ["Clear sky", "☀️"],
    1: ["Mainly clear", "🌤️"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Fog", "🌫️"],
    48: ["Freezing fog", "🌫️"],
    51: ["Light drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy drizzle", "🌧️"],
    61: ["Light rain", "🌦️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy rain", "🌧️"],
    66: ["Freezing rain", "🌧️"],
    67: ["Freezing rain", "🌧️"],
    71: ["Light snow", "🌨️"],
    73: ["Snow", "❄️"],
    75: ["Heavy snow", "❄️"],
    77: ["Snow grains", "🌨️"],
    80: ["Rain showers", "🌦️"],
    81: ["Rain showers", "🌧️"],
    82: ["Heavy rain showers", "🌧️"],
    85: ["Snow showers", "🌨️"],
    86: ["Heavy snow showers", "❄️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with hail", "⛈️"],
    99: ["Thunderstorm with hail", "⛈️"],
};


class destinationWeather extends HTMLElement {

    constructor() {
        super();
        this.STATUS = {
            loading: "Checking conditions...",
            error: "Couldn't load conditions. Press Try again.",
        };
    }

    static observedAttributes = ["units"];

    attributeChangedCallback(name, oldValue, newValue) {
        // this.status only exists once build() has run
        if (this.status && oldValue !== newValue) {
            this.load();
        }
    }

    get units() {
        const value = this.getAttribute("units");
        return UNITS.includes(value) ? value : DEFAULT_UNITS;
    }

    connectedCallback() {
        this.build();
        this.load();
    }

    build() {
        // removes the no-JavaScript fallback
        this.replaceChildren();

        this.icon = document.createElement("span");
        this.icon.className = "dw-icon";
        this.icon.setAttribute("role", "img");

        this.description = document.createElement("p");
        this.description.className = "dw-description";

        this.readings = document.createElement("dl");
        this.readings.className = "dw-readings";

        this.status = document.createElement("p");
        this.status.className = "dw-status";
        this.status.setAttribute("role", "status");

        this.retry = document.createElement("button");
        this.retry.type = "button";
        this.retry.textContent = "Try again";
        this.retry.hidden = true;
        this.retry.addEventListener("click", this.load.bind(this));

        this.append(this.icon, this.description, this.readings, this.status, this.retry);
    }

    requestUrl() {
        const url = new URL("https://api.open-meteo.com/v1/forecast");
        url.searchParams.set("latitude", this.getAttribute("latitude"));
        url.searchParams.set("longitude", this.getAttribute("longitude"));
        url.searchParams.set("current", "temperature_2m,apparent_temperature,wind_speed_10m,snowfall,weather_code");
        url.searchParams.set("temperature_unit", this.units);
        url.searchParams.set("wind_speed_unit", this.units === "celsius" ? "kmh" : "mph");
        url.searchParams.set("precipitation_unit", this.units === "celsius" ? "mm" : "inch");
        url.searchParams.set("timezone", "auto");
        return url;
    }

    async load() {
        let data;

        this.status.textContent = this.STATUS.loading;
        this.status.className = "dw-status loading";
        this.retry.disabled = true;

        try {
            const response = await fetch(this.requestUrl());

            // fetch only rejects on a network error, so check the status too
            if (!response.ok) {
                throw new Error(`HTTP status ${response.status}`);
            }

            data = await response.json();

            if (!Number.isFinite(data?.current?.temperature_2m)) {
                throw new Error("No temperature in the response.");
            }

        } catch (error) {
            console.error("Could not load the conditions.", error);
            this.showError();
            return;

        } finally {
            this.retry.disabled = false;
        }

        this.show(data);
    }

    show(data) {
        const current = data.current;
        const units = data.current_units;
        const [text, symbol] = WEATHER[current.weather_code] || ["Conditions unavailable", "❓"];

        this.icon.textContent = symbol;
        this.icon.setAttribute("aria-label", text);

        this.description.textContent = text;

        this.readings.replaceChildren();
        this.addReading("Temperature", current.temperature_2m, units.temperature_2m);
        this.addReading("Feels like", current.apparent_temperature, units.apparent_temperature);
        this.addReading("Wind", current.wind_speed_10m, units.wind_speed_10m);
        this.addReading("Snowfall", current.snowfall, units.snowfall);

        this.status.textContent = "Updated " + new Date(current.time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
        this.status.className = "dw-status";
        this.retry.hidden = true;
    }

    addReading(label, value, unit) {
        if (value === undefined || value === null) {
            return;
        }

        const dt = document.createElement("dt");
        dt.textContent = label;

        const dd = document.createElement("dd");
        dd.textContent = value + " " + unit;

        this.readings.append(dt, dd);
    }

    showError() {
        this.icon.textContent = "";
        this.icon.removeAttribute("aria-label");
        this.description.textContent = "";
        this.readings.replaceChildren();
        this.status.textContent = this.STATUS.error;
        this.status.className = "dw-status error";
        this.retry.hidden = false;
    }
}


const weather = document.querySelector("destination-weather");
const unitToggle = document.getElementById("unit-toggle");

function loadUnits() {
    try {
        const saved = localStorage.getItem(UNITS_KEY);
        return UNITS.includes(saved) ? saved : DEFAULT_UNITS;
    } catch (error) {
        console.error("Could not read the saved units.", error);
        return DEFAULT_UNITS;
    }
}

function saveUnits(units) {
    try {
        localStorage.setItem(UNITS_KEY, units);
    } catch (error) {
        console.error("Could not save the units.", error);
    }
}

function setUnits(units) {
    weather.setAttribute("units", units);
    unitToggle.textContent = units === "celsius" ? "Show °F" : "Show °C";
}

function toggleUnits() {
    const units = weather.getAttribute("units") === "celsius" ? "fahrenheit" : "celsius";
    setUnits(units);
    saveUnits(units);
}

if (weather && unitToggle) {
    unitToggle.addEventListener("click", toggleUnits);
    unitToggle.hidden = false;

    // runs before define() so the element upgrades with the saved units
    setUnits(loadUnits());
}

customElements.define("destination-weather", destinationWeather);
