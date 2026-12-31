"use client";

import { useEffect, useState } from "react";
import {
  Cloud,
  CloudRain,
  CloudSun,
  Droplets,
  Gauge,
  MapPin,
  Sun,
  Thermometer,
  Umbrella,
  Wind,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function WeatherPage() {
  const [weather, setWeather] = useState(null);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        console.log("REAL LOCATION:");
        console.log("Latitude:", latitude);
        console.log("Longitude:", longitude);

        setLocation({
          latitude,
          longitude,
        });

        const url =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${latitude}` +
          `&longitude=${longitude}` +
          `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m` +
          `&hourly=temperature_2m,precipitation_probability,precipitation,weather_code` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum` +
          `&timezone=auto` +
          `&forecast_days=7`;

        try {
          const response = await fetch(url);

          if (!response.ok) {
            throw new Error("Weather API request failed");
          }

          const data = await response.json();

          console.log("WEATHER DATA:", data);

          setWeather(data);
        } catch (err) {
          console.error(err);
          setError("Unable to fetch weather data.");
        } finally {
          setLoading(false);
        }
      },

      (error) => {
        console.error("LOCATION ERROR:", error);

        if (error.code === error.PERMISSION_DENIED) {
          setError("Location permission was denied.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setError("Your location could not be determined.");
        } else if (error.code === error.TIMEOUT) {
          setError("Location request timed out.");
        } else {
          setError("Unable to get your location.");
        }

        setLoading(false);
      }
    );
  }, []);

  const getWeatherInfo = (code) => {
    if (code === 0) {
      return {
        label: "Clear sky",
        icon: Sun,
      };
    }

    if ([1, 2, 3].includes(code)) {
      return {
        label: "Partly cloudy",
        icon: CloudSun,
      };
    }

    if ([45, 48].includes(code)) {
      return {
        label: "Foggy",
        icon: Cloud,
      };
    }

    if ([51, 53, 55, 56, 57].includes(code)) {
      return {
        label: "Drizzle",
        icon: CloudRain,
      };
    }

    if ([61, 63, 65, 66, 67].includes(code)) {
      return {
        label: "Rain",
        icon: CloudRain,
      };
    }

    if ([71, 73, 75, 77].includes(code)) {
      return {
        label: "Snow",
        icon: Cloud,
      };
    }

    if ([80, 81, 82].includes(code)) {
      return {
        label: "Rain showers",
        icon: CloudRain,
      };
    }

    if ([95, 96, 99].includes(code)) {
      return {
        label: "Thunderstorm",
        icon: CloudRain,
      };
    }

    return {
      label: "Unknown",
      icon: Cloud,
    };
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  };

  const currentWeather = weather
    ? getWeatherInfo(weather.current.weather_code)
    : null;

  const CurrentIcon = currentWeather?.icon;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl">

        {/* Header */}

        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50">
              <CloudSun
                size={24}
                className="text-green-600"
              />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Weather
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Current weather conditions and a 7-day forecast for your location.
              </p>
            </div>
          </div>
        </div>

        {/* Error */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Loading */}

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
            Detecting your location and loading weather data...
          </div>
        )}

        {!loading && weather && (
          <>
            {/* Location */}

            {location && (
              <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
                <MapPin size={17} className="text-green-600" />

                <span>
                  Weather based on your current location
                </span>
              </div>
            )}

            {/* Current Weather */}

            <div className="mb-6 grid gap-6 lg:grid-cols-3">

              {/* Main Current Card */}

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">

                <div className="flex items-start justify-between">

                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Current Weather
                    </p>

                    <div className="mt-3 flex items-center gap-4">

                      {CurrentIcon && (
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50">
                          <CurrentIcon
                            size={38}
                            className="text-green-600"
                          />
                        </div>
                      )}

                      <div>
                        <div className="text-4xl font-bold text-slate-900">
                          {weather.current.temperature_2m}
                          {weather.current_units.temperature_2m}
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          {currentWeather?.label}
                        </p>
                      </div>

                    </div>
                  </div>

                  <div className="hidden text-right sm:block">
                    <p className="text-xs uppercase tracking-wide text-slate-400">
                      Updated
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {new Date(
                        weather.current.time
                      ).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                </div>

                {/* Current Metrics */}

                <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">

                  <div className="rounded-xl bg-slate-50 p-4">
                    <Thermometer
                      size={18}
                      className="mb-2 text-slate-500"
                    />

                    <p className="text-xs text-slate-400">
                      Temperature
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {weather.current.temperature_2m}
                      {weather.current_units.temperature_2m}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <Droplets
                      size={18}
                      className="mb-2 text-slate-500"
                    />

                    <p className="text-xs text-slate-400">
                      Humidity
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {weather.current.relative_humidity_2m}
                      {weather.current_units.relative_humidity_2m}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <Umbrella
                      size={18}
                      className="mb-2 text-slate-500"
                    />

                    <p className="text-xs text-slate-400">
                      Rainfall
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {weather.current.precipitation}
                      {weather.current_units.precipitation}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <Wind
                      size={18}
                      className="mb-2 text-slate-500"
                    />

                    <p className="text-xs text-slate-400">
                      Wind
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {weather.current.wind_speed_10m}
                      {weather.current_units.wind_speed_10m}
                    </p>
                  </div>

                </div>
              </div>

              {/* Location Card */}

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                <div className="flex items-center gap-2">
                  <MapPin
                    size={19}
                    className="text-green-600"
                  />

                  <h2 className="font-semibold text-slate-900">
                    Your Location
                  </h2>
                </div>

                <div className="mt-6 space-y-4">

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400">
                      Latitude
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {location?.latitude.toFixed(5)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400">
                      Longitude
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {location?.longitude.toFixed(5)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400">
                      Timezone
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {weather.timezone}
                    </p>
                  </div>

                </div>

              </div>

            </div>

            {/* 7 Day Forecast */}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              <div className="border-b border-slate-100 bg-slate-50 px-5 py-4">

                <h2 className="font-semibold text-slate-900">
                  7-Day Forecast
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Daily temperature and precipitation outlook
                </p>

              </div>

              {/* Desktop Header */}

              <div className="hidden grid-cols-6 border-b border-slate-100 px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-400 md:grid">
                <span>Day</span>
                <span>Weather</span>
                <span>Min Temp</span>
                <span>Max Temp</span>
                <span>Rain Chance</span>
                <span>Rainfall</span>
              </div>

              {/* Forecast Rows */}

              {weather.daily.time.map((date, index) => {
                const dayWeather = getWeatherInfo(
                  weather.daily.weather_code[index]
                );

                const DayIcon = dayWeather.icon;

                return (
                  <div
                    key={date}
                    className="grid gap-3 border-b border-slate-100 p-5 last:border-0 md:grid-cols-6 md:items-center"
                  >

                    {/* Day */}

                    <div>
                      <p className="font-semibold text-slate-900">
                        {index === 0
                          ? "Today"
                          : formatDate(date)}
                      </p>
                    </div>

                    {/* Weather */}

                    <div className="flex items-center gap-2">

                      <DayIcon
                        size={20}
                        className="text-green-600"
                      />

                      <span className="text-sm text-slate-600">
                        {dayWeather.label}
                      </span>

                    </div>

                    {/* Min */}

                    <div>
                      <span className="text-xs text-slate-400 md:hidden">
                        Min:{" "}
                      </span>

                      <span className="font-semibold text-slate-900">
                        {weather.daily.temperature_2m_min[index]}
                        {weather.daily_units.temperature_2m_min}
                      </span>
                    </div>

                    {/* Max */}

                    <div>
                      <span className="text-xs text-slate-400 md:hidden">
                        Max:{" "}
                      </span>

                      <span className="font-semibold text-slate-900">
                        {weather.daily.temperature_2m_max[index]}
                        {weather.daily_units.temperature_2m_max}
                      </span>
                    </div>

                    {/* Rain Probability */}

                    <div className="flex items-center gap-2">

                      <Umbrella
                        size={16}
                        className="text-slate-400"
                      />

                      <span className="font-semibold text-slate-900">
                        {
                          weather.daily
                            .precipitation_probability_max[index]
                        }
                        {weather.daily_units
                          .precipitation_probability_max}
                      </span>

                    </div>

                    {/* Rainfall */}

                    <div className="font-semibold text-slate-900">

                      {weather.daily.precipitation_sum[index]}
                      {weather.daily_units.precipitation_sum}

                    </div>

                  </div>
                );
              })}

            </div>

            {/* Footer */}

            <p className="mt-4 text-xs text-slate-400">
          
            </p>

          </>
        )}

      </div>
    </DashboardLayout>
  );
}