import React, { useState } from 'react';
import { 
  Calendar, 
  Wind, 
  Umbrella, 
  Sun, 
  Sunrise, 
  Sunset, 
  Thermometer,
  ChevronRight
} from 'lucide-react';
import { WeatherData } from '../types';
import { 
  getWeatherCondition, 
  formatTemp, 
  formatWindSpeed, 
  formatDate,
  getUVIndexLevel
} from '../utils/weatherUtils';
import { motion, AnimatePresence } from 'motion/react';

interface ForecastSectionProps {
  weatherData: WeatherData;
  useImperial: boolean;
}

export default function ForecastSection({ weatherData, useImperial }: ForecastSectionProps) {
  const daily = weatherData.daily;
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);

  const formatSunTime = (timeStr: string) => {
    if (!timeStr) return '--:--';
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

  const activeDay = {
    date: formatDate(daily.time[selectedDayIndex]),
    rawDate: daily.time[selectedDayIndex],
    weatherCode: daily.weather_code[selectedDayIndex],
    tempMax: daily.temperature_2m_max[selectedDayIndex],
    tempMin: daily.temperature_2m_min[selectedDayIndex],
    apparentMax: daily.apparent_temperature_max[selectedDayIndex],
    apparentMin: daily.apparent_temperature_min[selectedDayIndex],
    precipitation: daily.precipitation_sum[selectedDayIndex],
    windSpeed: daily.wind_speed_10m_max[selectedDayIndex],
    sunrise: formatSunTime(daily.sunrise[selectedDayIndex]),
    sunset: formatSunTime(daily.sunset[selectedDayIndex]),
    uv: daily.uv_index_max[selectedDayIndex],
  };

  const activeCondition = getWeatherCondition(activeDay.weatherCode, 1);

  return (
    <div id="forecast-section-container" className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-zinc-500" />
          7-Day Outlook
        </h3>
        <span className="text-xs text-blue-400 font-medium bg-blue-500/5 px-2.5 py-1 rounded-full border border-blue-500/10">Click any day to view details</span>
      </div>

      {/* Grid of Days */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3" id="forecast-days-grid">
        {daily.time.map((dateStr, index) => {
          const isSelected = selectedDayIndex === index;
          const wCode = daily.weather_code[index];
          const cond = getWeatherCondition(wCode, 1);
          const DayIcon = cond.icon;
          const maxTemp = daily.temperature_2m_max[index];
          const minTemp = daily.temperature_2m_min[index];
          const formattedDay = formatDate(dateStr).split(',')[0]; // "Tue"
          const formattedMonthDay = formatDate(dateStr).split(',')[1]?.trim() || ''; // "Jul 14"

          return (
            <motion.button
              key={dateStr}
              type="button"
              id={`forecast-day-btn-${index}`}
              onClick={() => setSelectedDayIndex(index)}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              className={`p-4 rounded-2xl border text-center transition-all duration-200 cursor-pointer flex flex-col items-center gap-3 relative overflow-hidden group ${
                isSelected
                  ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/15'
                  : 'bg-zinc-900 border-zinc-800/80 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-850/40 shadow-sm'
              }`}
            >
              {/* Little circle for active day indicator on mobile */}
              {isSelected && (
                <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-white rounded-full" />
              )}

              <div className="text-center">
                <p className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-zinc-100'}`}>
                  {index === 0 ? 'Today' : formattedDay}
                </p>
                <p className={`text-[10px] mt-0.5 font-semibold tracking-wide ${isSelected ? 'text-blue-100' : 'text-zinc-500'}`}>
                  {formattedMonthDay}
                </p>
              </div>

              <div className={`p-2.5 rounded-xl transition-colors border ${
                isSelected ? 'bg-white/10 border-white/10' : 'bg-zinc-950/60 border-zinc-800/40 group-hover:bg-zinc-800'
              }`}>
                <DayIcon className={`h-6 w-6 ${isSelected ? 'text-white' : cond.iconColor}`} />
              </div>

              <p className={`text-[10px] font-medium line-clamp-1 h-3.5 max-w-full ${isSelected ? 'text-blue-100' : 'text-zinc-400'}`}>
                {cond.label}
              </p>

              <div className="flex items-center justify-center gap-2 mt-1 w-full border-t pt-2" style={{ borderColor: isSelected ? 'rgba(255,255,255,0.1)' : 'rgba(39,39,42,0.6)' }}>
                <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-zinc-100'}`}>
                  {formatTemp(maxTemp, useImperial)}
                </span>
                <span className={`text-[10px] font-semibold ${isSelected ? 'text-blue-200' : 'text-zinc-500'}`}>
                  {formatTemp(minTemp, useImperial)}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Day Sub-Panel Details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedDayIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 sm:p-7 rounded-3xl border border-zinc-800 shadow-xl shadow-black/20 overflow-hidden relative"
          id="forecast-day-details-panel"
        >
          {/* Subtle colored side accent */}
          <div className={`absolute top-0 bottom-0 left-0 w-2 bg-gradient-to-b ${activeCondition.bgGradient}`} />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-5 border-b border-zinc-800/80">
            <div className="space-y-1.5 pl-2">
              <span className="text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded border border-blue-500/25">
                {selectedDayIndex === 0 ? 'Selected: Today' : `Selected: Day ${selectedDayIndex + 1}`}
              </span>
              <h4 className="text-xl font-bold text-white font-display flex items-center gap-1.5">
                {activeDay.date}
              </h4>
              <p className="text-xs text-zinc-400">
                Weather conditions: <span className="font-semibold text-zinc-200">{activeCondition.label}</span>
              </p>
            </div>

            <div className="flex items-center gap-4 bg-zinc-950/40 p-3 rounded-2xl border border-zinc-800 self-start md:self-auto">
              <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/10">
                <Thermometer className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold mb-0.5">Temperature Span</p>
                <p className="text-sm font-semibold text-white">
                  {formatTemp(activeDay.tempMin, useImperial)} to {formatTemp(activeDay.tempMax, useImperial)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pl-2" id="day-forecast-details-grid">
            {/* Stat 1: Feels Like Max */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-zinc-400">
                <Thermometer className="h-4 w-4 text-rose-400" />
                <span className="text-xs font-medium">Feels Like Range</span>
              </div>
              <p className="text-base font-semibold text-zinc-100">
                {formatTemp(activeDay.apparentMin, useImperial)} – {formatTemp(activeDay.apparentMax, useImperial)}
              </p>
              <p className="text-[10px] text-zinc-500 leading-normal">Apparent thermal comfort range</p>
            </div>

            {/* Stat 2: Precip Sum */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-zinc-400">
                <Umbrella className="h-4 w-4 text-teal-400" />
                <span className="text-xs font-medium">Precipitation Sum</span>
              </div>
              <p className="text-base font-semibold text-zinc-100">
                {activeDay.precipitation} mm
              </p>
              <p className="text-[10px] text-zinc-500 leading-normal">Total rain/snow predicted sum</p>
            </div>

            {/* Stat 3: Wind Max */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-zinc-400">
                <Wind className="h-4 w-4 text-sky-400" />
                <span className="text-xs font-medium">Peak Wind Speed</span>
              </div>
              <p className="text-base font-semibold text-zinc-100">
                {formatWindSpeed(activeDay.windSpeed, useImperial)}
              </p>
              <p className="text-[10px] text-zinc-500 leading-normal">Max forecast wind gust velocity</p>
            </div>

            {/* Stat 4: Solar UV Peak */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-zinc-400">
                <Sun className="h-4 w-4 text-amber-400" />
                <span className="text-xs font-medium">Max UV Index</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-semibold text-zinc-100">{activeDay.uv}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getUVIndexLevel(activeDay.uv).colorClass} border border-white/10`}>
                  {getUVIndexLevel(activeDay.uv).label}
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-normal">Protect skin from daily solar peaks</p>
            </div>
          </div>

          {/* Sunrise and Sunset sub-bars */}
          <div className="mt-6 pt-5 border-t border-zinc-800/80 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center pl-2 text-zinc-400">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Sunrise className="h-4 w-4 text-orange-400" />
                <span className="text-xs">Sunrise: <span className="font-bold text-zinc-200">{activeDay.sunrise}</span></span>
              </div>
              <div className="flex items-center gap-2">
                <Sunset className="h-4 w-4 text-violet-400" />
                <span className="text-xs">Sunset: <span className="font-bold text-zinc-200">{activeDay.sunset}</span></span>
              </div>
            </div>
            <div className="text-[10px] text-zinc-500 self-end">
              All astronomical indices scaled for current coordinates
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
