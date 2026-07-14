import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { City } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CitySearchProps {
  onSelectCity: (city: City) => void;
  selectedCity: City | null;
}

const PRESET_CITIES: Omit<City, 'id'>[] = [
  { name: 'New York', latitude: 40.7128, longitude: -74.0060, country: 'United States', country_code: 'US', timezone: 'America/New_York', admin1: 'New York' },
  { name: 'London', latitude: 51.5074, longitude: -0.1278, country: 'United Kingdom', country_code: 'GB', timezone: 'Europe/London', admin1: 'England' },
  { name: 'Tokyo', latitude: 35.6762, longitude: 139.6503, country: 'Japan', country_code: 'JP', timezone: 'Asia/Tokyo', admin1: 'Tokyo' },
  { name: 'Paris', latitude: 48.8566, longitude: 2.3522, country: 'France', country_code: 'FR', timezone: 'Europe/Paris', admin1: 'Île-de-France' },
  { name: 'Sydney', latitude: -33.8688, longitude: 151.2093, country: 'Australia', country_code: 'AU', timezone: 'Australia/Sydney', admin1: 'New South Wales' },
];

export default function CitySearch({ onSelectCity, selectedCity }: CitySearchProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle outside clicks to close suggestions dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch suggestions when query changes
  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      setError(null);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
            query
          )}&count=6&language=en&format=json`
        );
        if (!response.ok) {
          throw new Error('Failed to fetch cities. Please try again.');
        }
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
          const formattedCities: City[] = data.results.map((item: any) => ({
            id: item.id,
            name: item.name,
            latitude: item.latitude,
            longitude: item.longitude,
            country: item.country || '',
            country_code: item.country_code || '',
            admin1: item.admin1 || '',
            timezone: item.timezone || 'UTC',
          }));
          setSuggestions(formattedCities);
          setIsOpen(true);
        } else {
          setSuggestions([]);
          setError('No cities found matching that name');
        }
      } catch (err: any) {
        setError(err.message || 'Error looking up city');
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 400); // 400ms debounce

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const handleSelect = (city: City) => {
    onSelectCity(city);
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
    setError(null);
  };

  const handlePresetSelect = (preset: Omit<City, 'id'>, index: number) => {
    // Generate a temporary id for preset selection
    const cityWithId: City = {
      ...preset,
      id: -100 - index,
    };
    onSelectCity(cityWithId);
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
    setError(null);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSelect(suggestions[0]);
    } else if (query.trim().length > 0 && !loading) {
      setError('Searching... Please select from the suggestions.');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto" ref={containerRef} id="search-container">
      <form onSubmit={handleSearchSubmit} className="relative z-30">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            {loading ? (
              <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
            ) : (
              <Search className="h-5 w-5 text-zinc-500" />
            )}
          </div>
          <input
            id="city-search-input"
            type="text"
            className="block w-full pl-11 pr-12 py-3.5 bg-zinc-900/90 border border-zinc-800 rounded-2xl leading-5 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-zinc-700 transition-all duration-200 text-base shadow-lg hover:border-zinc-800/80"
            placeholder="Search for a city (e.g. Paris, Tokyo, New York)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
          />
          {query && (
            <button
              type="button"
              id="clear-search-btn"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
                setError(null);
              }}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-zinc-500 hover:text-zinc-300 focus:outline-none"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Suggestions dropdown */}
        <AnimatePresence>
          {isOpen && (suggestions.length > 0 || error) && (
            <motion.div
              id="suggestions-dropdown"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 mt-2 bg-zinc-900 rounded-2xl border border-zinc-800 shadow-2xl shadow-black/60 overflow-hidden max-h-72 overflow-y-auto"
            >
              {error ? (
                <div id="search-error-msg" className="px-5 py-4 text-sm text-zinc-400 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                  {error}
                </div>
              ) : (
                <ul className="divide-y divide-zinc-800/60">
                  {suggestions.map((city) => (
                    <li key={city.id || `${city.latitude}-${city.longitude}`}>
                      <button
                        type="button"
                        onClick={() => handleSelect(city)}
                        className="w-full px-5 py-3.5 text-left flex items-center justify-between hover:bg-zinc-800/80 transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <MapPin className="h-4 w-4 text-zinc-500 group-hover:text-blue-400 transition-colors" />
                          <div>
                            <span className="font-medium text-zinc-200">{city.name}</span>
                            {city.admin1 && (
                              <span className="text-zinc-500 text-xs ml-1.5">
                                , {city.admin1}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded group-hover:bg-blue-500/15 group-hover:text-blue-400 transition-all font-medium border border-zinc-800">
                          {city.country_code || city.country}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Preset cities */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2" id="preset-cities-container">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mr-1">Popular:</span>
        {PRESET_CITIES.map((preset, index) => {
          const isSelected = selectedCity && selectedCity.name.toLowerCase() === preset.name.toLowerCase() && selectedCity.country_code === preset.country_code;
          return (
            <button
              key={preset.name}
              type="button"
              id={`preset-city-${preset.name.toLowerCase()}`}
              onClick={() => handlePresetSelect(preset, index)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-blue-500/10 border-blue-500/30 text-blue-400 shadow-sm'
                  : 'bg-zinc-900 border-zinc-800/80 text-zinc-300 hover:border-zinc-700 hover:text-white hover:bg-zinc-800/50 shadow-xs'
              }`}
            >
              <MapPin className={`h-3 w-3 ${isSelected ? 'text-blue-400' : 'text-zinc-500'}`} />
              {preset.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
