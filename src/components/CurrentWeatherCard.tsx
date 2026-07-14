import React from 'react';
import { 
  Wind, 
  Droplets, 
  Compass, 
  Sunrise, 
  Sunset, 
  Umbrella, 
  Sun, 
  Cloud,
  Thermometer,
  MapPin
} from 'lucide-react';
import { City, WeatherData } from '../types';
import { 
  getWeatherCondition, 
  formatTemp, 
  formatWindSpeed, 
  getWindDirection, 
  getUVIndexLevel 
} from '../utils/weatherUtils';
import { motion } from 'motion/react';

interface CurrentWeatherCardProps {
  selectedCity: City;
  weatherData: WeatherData;
  useImperial: boolean;
  onToggleUnits: () => void;
}

export default function CurrentWeatherCard({
  selectedCity,
  weatherData,
  useImperial,
  onToggleUnits,
}: CurrentWeatherCardProps) {
  const current = weatherData.current;
  const daily = weatherData.daily;
  
  const condition = getWeatherCondition(current.weather_code, current.is_day);
  const IconComponent = condition.icon;

  // Formatting sunrise and sunset
  const formatSunTime = (timeStr: string) => {
    try {
      const date = new Date(timeStr);
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } catch (e) {
      return timeStr.split('T')[1] || timeStr;
    }
  };

  const currentSunrise = daily.sunrise?.[0] ? formatSunTime(daily.sunrise[0]) : '--:--';
  const currentSunset = daily.sunset?.[0] ? formatSunTime(daily.sunset[0]) : '--:--';
  const currentUV = daily.uv_index_max?.[0] || 0;
  const uvLevel = getUVIndexLevel(currentUV);

  return (
    <motion.div
      id="current-weather-card"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl shadow-black/40 overflow-hidden animate-fade-in"
    >
      {/* Dynamic Header Gradient banner */}
      <div className="p-6 sm:p-8 bg-zinc-900/40 text-white relative overflow-hidden border-b border-zinc-850" id="weather-banner">
        {/* Dynamic colored background glow */}
        <div className={`absolute top-[-50px] right-[-50px] w-72 h-72 bg-gradient-to-br ${condition.bgGradient} opacity-15 rounded-full blur-[80px] pointer-events-none`} />
        <div className="absolute bottom-[-30px] left-[-30px] w-52 h-52 bg-blue-500/5 rounded-full blur-[60px] pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded border border-blue-500/25">
                Current Condition
              </span>
              <button
                id="toggle-units-btn"
                onClick={onToggleUnits}
                className="text-xs bg-zinc-800 hover:bg-zinc-700 active:scale-95 transition-all text-zinc-300 font-medium px-3 py-1 rounded-full border border-zinc-700 cursor-pointer shadow-sm"
              >
                Switch to {useImperial ? '°C, km/h' : '°F, mph'}
              </button>
            </div>
            
            <div className="space-y-1">
              <h2 className="text-3xl sm:text-5xl font-light tracking-tight text-white flex items-center gap-2.5" id="current-city-name">
                <MapPin className="h-6 w-6 text-blue-400 shrink-0" />
                {selectedCity.name}
              </h2>
              <p className="text-zinc-400 text-sm font-medium flex items-center gap-1.5" id="current-city-details">
                {selectedCity.admin1 && `${selectedCity.admin1}, `}
                {selectedCity.country} ({selectedCity.country_code})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 sm:gap-6" id="temperature-main-display">
            <div className="p-3.5 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-lg">
              <IconComponent className={`h-12 w-12 sm:h-16 sm:w-16 animate-pulse ${condition.iconColor}`} />
            </div>
            <div>
              <div className="text-5xl sm:text-7xl font-extrabold tracking-tighter text-white" id="current-temp-text">
                {formatTemp(current.temperature_2m, useImperial)}
              </div>
              <p className="text-zinc-100 font-medium text-lg mt-0.5" id="current-condition-label">
                {condition.label}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of detailed conditions */}
      <div className="p-6 sm:p-8 bg-zinc-950/30" id="weather-details-grid">
        <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-6">
          Atmospheric Indicators
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          
          {/* Card 1: Feels Like */}
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800/80 flex items-start gap-4 group hover:border-zinc-700 transition-colors" id="details-feels-like">
            <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/10">
              <Thermometer className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1.5">Feels Like</p>
              <p className="text-2xl font-semibold text-zinc-100" id="apparent-temp-val">
                {formatTemp(current.apparent_temperature, useImperial)}
              </p>
              <p className="text-[10px] text-zinc-500 mt-1">Thermal comfort index</p>
            </div>
          </div>

          {/* Card 2: Wind */}
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800/80 flex items-start gap-4 group hover:border-zinc-700 transition-colors" id="details-wind">
            <div className="p-2.5 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/10">
              <Wind className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1.5">Wind Velocity</p>
              <p className="text-2xl font-semibold text-zinc-100" id="wind-speed-val">
                {formatWindSpeed(current.wind_speed_10m, useImperial)}
              </p>
              <p className="text-[10px] text-zinc-500 flex items-center gap-1 mt-1">
                <Compass className="h-3 w-3 shrink-0 text-zinc-500 animate-spin-slow" />
                {getWindDirection(current.wind_direction_10m)} ({current.wind_direction_10m}°)
              </p>
            </div>
          </div>

          {/* Card 3: Humidity */}
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800/80 flex items-start gap-4 group hover:border-zinc-700 transition-colors" id="details-humidity">
            <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/10">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1.5">Humidity</p>
              <p className="text-2xl font-semibold text-zinc-100" id="humidity-val">
                {current.relative_humidity_2m}%
              </p>
              <p className="text-[10px] text-zinc-500 mt-1">Moisture in target zone</p>
            </div>
          </div>

          {/* Card 4: Precipitation */}
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800/80 flex items-start gap-4 group hover:border-zinc-700 transition-colors" id="details-precipitation">
            <div className="p-2.5 bg-teal-500/10 text-teal-400 rounded-xl border border-teal-500/10">
              <Umbrella className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1.5">Precipitation</p>
              <p className="text-2xl font-semibold text-zinc-100" id="precipitation-val">
                {current.precipitation} mm
              </p>
              <p className="text-[10px] text-zinc-500 mt-1">Current precipitation sum</p>
            </div>
          </div>

          {/* Card 5: UV Index */}
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800/80 flex items-start gap-4 group hover:border-zinc-700 transition-colors" id="details-uv">
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/10">
              <Sun className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1.5">UV Index Max</p>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                <span className="text-2xl font-semibold text-zinc-100" id="uv-index-val">{currentUV}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${uvLevel.colorClass} border border-white/10`}>
                  {uvLevel.label}
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-1">Solar radiation level</p>
            </div>
          </div>

          {/* Card 6: Cloud Cover */}
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800/80 flex items-start gap-4 group hover:border-zinc-700 transition-colors" id="details-clouds">
            <div className="p-2.5 bg-zinc-800 text-zinc-400 rounded-xl border border-zinc-700/50">
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1.5">Cloud Cover</p>
              <p className="text-2xl font-semibold text-zinc-100" id="cloud-cover-val">
                {current.cloud_cover}%
              </p>
              <p className="text-[10px] text-zinc-500 mt-1">Sky opacity coverage</p>
            </div>
          </div>

          {/* Card 7: Sunrise */}
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800/80 flex items-start gap-4 group hover:border-zinc-700 transition-colors" id="details-sunrise">
            <div className="p-2.5 bg-orange-500/10 text-orange-400 rounded-xl border border-orange-500/10">
              <Sunrise className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1.5">Sunrise</p>
              <p className="text-2xl font-semibold text-zinc-100" id="sunrise-time-val">
                {currentSunrise}
              </p>
              <p className="text-[10px] text-zinc-500 mt-1">Local dawn solar transit</p>
            </div>
          </div>

          {/* Card 8: Sunset */}
          <div className="bg-zinc-900/50 p-5 rounded-2xl border border-zinc-800/80 flex items-start gap-4 group hover:border-zinc-700 transition-colors" id="details-sunset">
            <div className="p-2.5 bg-violet-500/10 text-violet-400 rounded-xl border border-violet-500/10">
              <Sunset className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-1.5">Sunset</p>
              <p className="text-2xl font-semibold text-zinc-100" id="sunset-time-val">
                {currentSunset}
              </p>
              <p className="text-[10px] text-zinc-500 mt-1">Local dusk solar transit</p>
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
}
