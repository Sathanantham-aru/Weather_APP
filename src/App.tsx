import React, { useState, useEffect } from 'react';
import { 
  CloudSun, 
  Map, 
  RefreshCw, 
  AlertTriangle, 
  Sparkles,
  CloudLightning,
  Sun,
  Compass,
  ArrowUp,
  Search
} from 'lucide-react';
import { City, WeatherData } from './types';
import CitySearch from './components/CitySearch';
import CurrentWeatherCard from './components/CurrentWeatherCard';
import ForecastSection from './components/ForecastSection';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [useImperial, setUseImperial] = useState<boolean>(() => {
    // Persist unit preference in localStorage
    try {
      const stored = localStorage.getItem('weather_intelligence_units');
      return stored ? stored === 'imperial' : false;
    } catch (e) {
      return false;
    }
  });

  // Persist unit preference changes
  const handleToggleUnits = () => {
    setUseImperial((prev) => {
      const newVal = !prev;
      try {
        localStorage.setItem('weather_intelligence_units', newVal ? 'imperial' : 'metric');
      } catch (e) {}
      return newVal;
    });
  };

  // Fetch weather data whenever a city is selected
  useEffect(() => {
    if (!selectedCity) return;

    let isMounted = true;
    const fetchWeather = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.latitude}&longitude=${selectedCity.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,wind_speed_10m_max&timezone=auto`;
        
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to retrieve forecast data from Open-Meteo services.');
        }
        
        const data: WeatherData = await response.json();
        
        if (isMounted) {
          setWeatherData(data);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'An unexpected error occurred while querying weather data.');
          setWeatherData(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchWeather();

    return () => {
      isMounted = false;
    };
  }, [selectedCity]);

  // Quick refresh mechanism
  const handleRefresh = () => {
    if (!selectedCity) return;
    // Triggering a re-fetch by resetting state briefly or re-triggering the effect
    const tempCity = { ...selectedCity };
    setSelectedCity(null);
    setTimeout(() => {
      setSelectedCity(tempCity);
    }, 50);
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col font-sans selection:bg-zinc-800 selection:text-zinc-100" id="app-root-layout">
      
      {/* Header bar */}
      <header className="bg-zinc-950/80 border-b border-zinc-900 sticky top-0 z-40 backdrop-blur-md" id="app-header">
        <div className="max-w-6xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/5">
              <div className="w-5 h-5 bg-blue-500 rounded-full shadow-[0_0_12px_rgba(59,130,246,0.6)] flex items-center justify-center">
                <CloudSun className="h-3 w-3 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold font-display text-white tracking-tight leading-none" id="header-title">
                Weather<span className="text-blue-500 underline underline-offset-4 decoration-2">IQ</span>
              </h1>
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold font-sans mt-1 block">
                Intelligence Foundation v1.0
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {selectedCity && (
              <button
                id="refresh-btn"
                onClick={handleRefresh}
                disabled={loading}
                className="px-3 py-2 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-xl transition-all border border-zinc-800 bg-zinc-950 cursor-pointer disabled:opacity-50 flex items-center gap-1.5 text-xs font-semibold shadow-xs"
                title="Refresh current data"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-blue-500' : ''}`} />
                <span className="hidden sm:inline">Sync telemetry</span>
              </button>
            )}
            <div className="text-[11px] font-mono text-zinc-400 font-medium hidden md:inline-block bg-zinc-900/60 px-2.5 py-1.5 rounded-lg border border-zinc-800">
              UTC: {new Date().toISOString().split('T')[1].slice(0, 5)}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 flex flex-col justify-start gap-8" id="app-main-content">
        
        {/* Search widget at the top */}
        <div className="w-full">
          <CitySearch onSelectCity={setSelectedCity} selectedCity={selectedCity} />
        </div>

        {/* Dynamic States rendering */}
        <AnimatePresence mode="wait">
          
          {/* STATE 1: Empty state before search */}
          {!selectedCity && !loading && (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="flex-grow flex flex-col items-center justify-center text-center max-w-2xl mx-auto py-12 px-4 space-y-6"
              id="empty-welcome-container"
            >
              <div className="relative">
                <div className="absolute -inset-1 rounded-full bg-blue-500/10 blur-xl animate-pulse" />
                <div className="relative bg-zinc-900 border border-zinc-800 shadow-xl p-6 rounded-3xl text-blue-400 flex items-center justify-center">
                  <CloudLightning className="h-12 w-12 animate-bounce" />
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-bold font-display text-white tracking-tight" id="empty-state-title">
                  Atmospheric Intelligence Core
                </h2>
                <p className="text-zinc-400 text-sm leading-relaxed" id="empty-state-desc">
                  Welcome to the Weather Intelligence framework. Search for a custom city above, or select one of our popular pre-configured regions, to unlock detailed meteorological telemetry and premium 7-day outlook forecasts.
                </p>
              </div>

              {/* Instructional mini-list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full pt-4 text-left" id="empty-state-features">
                <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl flex gap-3 shadow-xs">
                  <span className="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg text-xs font-bold shrink-0 self-start border border-blue-500/10">01</span>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-200">Geocoding Search</h4>
                    <p className="text-3xs text-zinc-500 mt-1 leading-relaxed">Converts target city queries into highly precise lat/lon coordinate markers instantly.</p>
                  </div>
                </div>
                <div className="bg-zinc-900/40 border border-zinc-800/80 p-4 rounded-2xl flex gap-3 shadow-xs">
                  <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg text-xs font-bold shrink-0 self-start border border-indigo-500/10">02</span>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-200">7-Day Predictor</h4>
                    <p className="text-3xs text-zinc-500 mt-1 leading-relaxed">Analyzes solar UV spikes, thermal ranges, and precipitation accumulation across the next week.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STATE 2: Loading State */}
          {loading && (
            <motion.div
              key="loading-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8 w-full"
              id="loading-skeletons"
            >
              {/* Current Weather Skeleton */}
              <div className="bg-zinc-900 rounded-3xl border border-zinc-800/80 shadow-md overflow-hidden animate-pulse">
                <div className="h-44 bg-zinc-950/60" />
                <div className="p-6 sm:p-8 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-20 bg-zinc-950/40 border border-zinc-800/40 rounded-2xl" />
                  ))}
                </div>
              </div>

              {/* 7-Day Forecast Skeleton */}
              <div className="space-y-4">
                <div className="h-4 w-32 bg-zinc-800 rounded animate-pulse" />
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                  {[...Array(7)].map((_, i) => (
                    <div key={i} className="h-36 bg-zinc-900 border border-zinc-800/40 rounded-2xl animate-pulse" />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* STATE 3: Error State */}
          {error && !loading && (
            <motion.div
              key="error-state"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-rose-950/20 border border-rose-900/30 text-rose-200 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-4 max-w-xl mx-auto my-12"
              id="error-alert-container"
            >
              <div className="p-3.5 bg-rose-900/20 text-rose-400 rounded-full border border-rose-500/20">
                <AlertTriangle className="h-8 w-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-lg text-white">Query Exception Encountered</h3>
                <p className="text-zinc-400 text-sm max-w-sm mx-auto">
                  {error}
                </p>
              </div>
              <button
                type="button"
                id="retry-search-btn"
                onClick={handleRefresh}
                className="mt-2 px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-xl text-sm border border-zinc-700 cursor-pointer shadow-md active:scale-95 transition-all"
              >
                Retry Request Sync
              </button>
            </motion.div>
          )}

          {/* STATE 4: Weather Data Display */}
          {selectedCity && weatherData && !loading && !error && (
            <motion.div
              key="weather-display"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8 w-full"
              id="weather-display-container"
            >
              {/* Current Weather display block */}
              <CurrentWeatherCard
                selectedCity={selectedCity}
                weatherData={weatherData}
                useImperial={useImperial}
                onToggleUnits={handleToggleUnits}
              />

              {/* 7-day outlook display block */}
              <ForecastSection
                weatherData={weatherData}
                useImperial={useImperial}
              />
            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Footer bar */}
      <footer className="bg-zinc-950 border-t border-zinc-900 mt-12 py-8" id="app-footer">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-xs text-zinc-500">
          <div>
            <p className="font-semibold text-zinc-400">Weather Intelligence Framework</p>
            <p className="mt-0.5">AtmosphereIQ • Assignment Level 2 Prototype</p>
          </div>
          <div className="flex flex-col sm:items-end gap-1 font-mono">
            <p>Sourced from Open-Meteo Public API</p>
            <p className="text-[9px] uppercase tracking-widest text-blue-500 font-bold">No authorization key required</p>
          </div>
        </div>
      </footer>

    </div>
  );
}
