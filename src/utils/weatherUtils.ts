import { 
  Sun, 
  Moon,
  Cloud, 
  CloudSun, 
  CloudRain, 
  CloudSnow, 
  CloudDrizzle, 
  CloudLightning, 
  CloudFog,
  LucideIcon
} from 'lucide-react';

export interface WeatherCondition {
  label: string;
  icon: LucideIcon;
  bgGradient: string; // Tailwind background gradient class
  cardBg: string; // Card background color
  accentColor: string; // Accent text or element color
  iconColor: string; // Icon Tailwind class
}

export function getWeatherCondition(code: number, isDay: number = 1): WeatherCondition {
  const day = isDay === 1;

  switch (code) {
    case 0: // Clear sky
      return {
        label: day ? 'Sunny' : 'Clear Sky',
        icon: day ? Sun : Moon,
        bgGradient: day 
          ? 'from-amber-400 via-orange-400 to-amber-500' 
          : 'from-slate-900 via-indigo-950 to-slate-900',
        cardBg: day ? 'bg-amber-50/80' : 'bg-indigo-950/40',
        accentColor: day ? 'text-amber-700' : 'text-indigo-300',
        iconColor: day ? 'text-amber-500' : 'text-indigo-400'
      };

    case 1: // Mainly clear
    case 2: // Partly cloudy
      return {
        label: day ? 'Partly Cloudy' : 'Partly Cloudy',
        icon: day ? CloudSun : Cloud,
        bgGradient: day 
          ? 'from-sky-400 via-blue-400 to-indigo-400' 
          : 'from-slate-950 via-slate-900 to-slate-950',
        cardBg: day ? 'bg-sky-50/80' : 'bg-slate-900/40',
        accentColor: day ? 'text-sky-700' : 'text-slate-400',
        iconColor: day ? 'text-sky-400' : 'text-slate-400'
      };

    case 3: // Overcast
      return {
        label: 'Overcast',
        icon: Cloud,
        bgGradient: 'from-slate-400 to-slate-500',
        cardBg: 'bg-slate-100/85',
        accentColor: 'text-slate-700',
        iconColor: 'text-slate-500'
      };

    case 45: // Fog
    case 48: // Depositing rime fog
      return {
        label: 'Foggy',
        icon: CloudFog,
        bgGradient: 'from-zinc-400 to-zinc-500',
        cardBg: 'bg-zinc-100/85',
        accentColor: 'text-zinc-700',
        iconColor: 'text-zinc-500'
      };

    case 51: // Light drizzle
    case 53: // Moderate drizzle
    case 55: // Dense drizzle
      return {
        label: 'Drizzle',
        icon: CloudDrizzle,
        bgGradient: 'from-teal-400 to-blue-500',
        cardBg: 'bg-teal-50/80',
        accentColor: 'text-teal-700',
        iconColor: 'text-teal-500'
      };

    case 56: // Light freezing drizzle
    case 57: // Dense freezing drizzle
    case 66: // Light freezing rain
    case 67: // Heavy freezing rain
      return {
        label: 'Freezing Rain',
        icon: CloudSnow,
        bgGradient: 'from-cyan-500 via-blue-500 to-indigo-600',
        cardBg: 'bg-cyan-50/80',
        accentColor: 'text-cyan-700',
        iconColor: 'text-cyan-500'
      };

    case 61: // Slight rain
    case 63: // Moderate rain
    case 65: // Heavy rain
      return {
        label: code === 65 ? 'Heavy Rain' : 'Rainy',
        icon: CloudRain,
        bgGradient: 'from-blue-400 via-indigo-400 to-slate-600',
        cardBg: 'bg-blue-50/80',
        accentColor: 'text-blue-700',
        iconColor: 'text-blue-500'
      };

    case 71: // Slight snowfall
    case 73: // Moderate snowfall
    case 75: // Heavy snowfall
    case 77: // Snow grains
      return {
        label: 'Snowy',
        icon: CloudSnow,
        bgGradient: 'from-indigo-400 via-cyan-300 to-sky-400',
        cardBg: 'bg-indigo-50/80',
        accentColor: 'text-indigo-700',
        iconColor: 'text-indigo-400'
      };

    case 80: // Slight rain showers
    case 81: // Moderate rain showers
    case 82: // Violent rain showers
      return {
        label: 'Rain Showers',
        icon: CloudRain,
        bgGradient: 'from-sky-400 via-blue-500 to-slate-700',
        cardBg: 'bg-sky-50/80',
        accentColor: 'text-sky-700',
        iconColor: 'text-sky-500'
      };

    case 85: // Slight snow showers
    case 86: // Heavy snow showers
      return {
        label: 'Snow Showers',
        icon: CloudSnow,
        bgGradient: 'from-blue-300 via-sky-200 to-indigo-400',
        cardBg: 'bg-blue-50/80',
        accentColor: 'text-blue-700',
        iconColor: 'text-blue-400'
      };

    case 95: // Thunderstorm
    case 96: // Thunderstorm with slight hail
    case 99: // Thunderstorm with heavy hail
      return {
        label: 'Thunderstorm',
        icon: CloudLightning,
        bgGradient: 'from-purple-600 via-indigo-700 to-slate-900',
        cardBg: 'bg-purple-950/20',
        accentColor: 'text-purple-300',
        iconColor: 'text-purple-400'
      };

    default:
      return {
        label: 'Unknown',
        icon: Cloud,
        bgGradient: 'from-slate-400 to-slate-500',
        cardBg: 'bg-slate-100/80',
        accentColor: 'text-slate-700',
        iconColor: 'text-slate-500'
      };
  }
}

export function celsiusToFahrenheit(c: number): number {
  return Math.round((c * 1.8 + 32) * 10) / 10;
}

export function formatWindSpeed(kmh: number, useImperial: boolean): string {
  if (useImperial) {
    // km/h to mph conversion: 1 km/h = 0.621371 mph
    const mph = Math.round(kmh * 0.621371);
    return `${mph} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function formatTemp(celsius: number, useImperial: boolean): string {
  const temp = useImperial ? celsiusToFahrenheit(celsius) : Math.round(celsius);
  return `${temp}°${useImperial ? 'F' : 'C'}`;
}

export function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  } catch (e) {
    return dateStr;
  }
}

export function getWindDirection(degree: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(((degree % 360) / 22.5)) % 16;
  return directions[index];
}

export function getUVIndexLevel(uv: number): { label: string; colorClass: string } {
  if (uv <= 2) return { label: 'Low', colorClass: 'bg-emerald-500 text-white' };
  if (uv <= 5) return { label: 'Moderate', colorClass: 'bg-amber-500 text-white' };
  if (uv <= 7) return { label: 'High', colorClass: 'bg-orange-500 text-white' };
  if (uv <= 10) return { label: 'Very High', colorClass: 'bg-rose-500 text-white' };
  return { label: 'Extreme', colorClass: 'bg-violet-600 text-white' };
}
