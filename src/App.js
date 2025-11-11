import React, { useState, useEffect } from 'react';
import { Cloud, Droplets, Wind, Search, Sun, CloudRain, CloudSnow, CloudDrizzle, MapPin, Eye, Gauge } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function WeatherDashboard() {
  const [city, setCity] = useState('Oran');
  const [searchInput, setSearchInput] = useState('');
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const API_KEY = 'process.env.REACT_APP_OPENWEATHER_KEY;
  
  const fetchWeatherData = async (cityName) => {
    setLoading(true);
    setError('');
    
    try {
      const currentResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=metric&lang=fr&appid=${API_KEY}`
      );
      
      if (!currentResponse.ok) {
        throw new Error('Ville non trouvée');
      }
      
      const currentData = await currentResponse.json();
      setCurrentWeather(currentData);
      
      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&units=metric&lang=fr&appid=${API_KEY}`
      );
      
      const forecastData = await forecastResponse.json();
      
      const dailyData = forecastData.list
        .filter((item, index) => index % 8 === 0)
        .slice(0, 5)
        .map(item => ({
          date: new Date(item.dt * 1000).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' }),
          temp: Math.round(item.main.temp),
          tempMin: Math.round(item.main.temp_min),
          tempMax: Math.round(item.main.temp_max),
          humidity: item.main.humidity,
          description: item.weather[0].description,
          icon: item.weather[0].main,
          pressure: item.main.pressure
        }));
      
      setForecast(dailyData);
      setCity(cityName);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData(city);
  }, []);

  const handleSearch = () => {
    if (searchInput.trim()) {
      fetchWeatherData(searchInput.trim());
      setSearchInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getWeatherIcon = (main, size = 'w-16 h-16') => {
    const iconClass = `${size} drop-shadow-lg`;
    switch(main) {
      case 'Clear': return <Sun className={`${iconClass} text-yellow-400 animate-pulse`} />;
      case 'Rain': return <CloudRain className={`${iconClass} text-blue-400`} />;
      case 'Snow': return <CloudSnow className={`${iconClass} text-blue-200`} />;
      case 'Drizzle': return <CloudDrizzle className={`${iconClass} text-blue-300`} />;
      default: return <Cloud className={`${iconClass} text-gray-400`} />;
    }
  };

  const getBackgroundGradient = () => {
    if (!currentWeather) return 'from-blue-400 via-blue-500 to-blue-600';
    const main = currentWeather.weather[0].main;
    switch(main) {
      case 'Clear': return 'from-orange-400 via-yellow-400 to-amber-500';
      case 'Rain': return 'from-gray-600 via-gray-700 to-slate-800';
      case 'Snow': return 'from-blue-200 via-blue-300 to-blue-400';
      case 'Clouds': return 'from-gray-400 via-gray-500 to-gray-600';
      default: return 'from-blue-400 via-blue-500 to-blue-600';
    }
  };

  if (loading && !currentWeather) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-20 w-20 border-b-4 border-white mx-auto mb-4"></div>
          <div className="text-white text-2xl font-semibold">Chargement...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${getBackgroundGradient()} p-4 md:p-8 transition-all duration-1000`}>
      <div className="max-w-7xl mx-auto">
        {/* Header avec effet glassmorphism */}
        <div className="text-center mb-8 backdrop-blur-sm bg-white/10 rounded-3xl p-8 shadow-2xl">
          <h1 className="text-5xl md:text-6xl font-black text-white mb-2 drop-shadow-lg">
            ☁️ Météo Dashboard
          </h1>
          <p className="text-white/90 text-lg mb-6">Prévisions en temps réel</p>
          
          <div className="flex gap-3 max-w-xl mx-auto">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="🔍 Rechercher une ville..."
              className="flex-1 px-6 py-4 rounded-2xl focus:outline-none focus:ring-4 focus:ring-white/50 text-lg font-medium shadow-lg transition-all"
            />
            <button
              onClick={handleSearch}
              className="bg-white text-blue-600 px-8 py-4 rounded-2xl hover:bg-blue-50 hover:scale-105 flex items-center gap-3 shadow-lg font-semibold transition-all duration-300"
            >
              <Search className="w-6 h-6" />
              Rechercher
            </button>
          </div>
          {error && (
            <div className="mt-4 bg-red-500/90 text-white px-6 py-3 rounded-xl inline-block shadow-lg">
              ⚠️ {error}
            </div>
          )}
        </div>

        {currentWeather && (
          <>
            {/* Météo actuelle - Design moderne */}
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-8 mb-8 transform hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <MapPin className="w-8 h-8 text-blue-600" />
                <h2 className="text-4xl font-black text-gray-800">{city}</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Grande carte température */}
                <div className="col-span-1 bg-gradient-to-br from-blue-500 to-purple-600 p-8 rounded-3xl text-white flex flex-col items-center justify-center shadow-xl">
                  {getWeatherIcon(currentWeather.weather[0].main, 'w-24 h-24')}
                  <p className="text-7xl font-black mt-4 drop-shadow-lg">
                    {Math.round(currentWeather.main.temp)}°
                  </p>
                  <p className="text-xl capitalize mt-3 font-semibold">
                    {currentWeather.weather[0].description}
                  </p>
                </div>
                
                {/* Stats grid moderne */}
                <div className="col-span-1 md:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl shadow-md hover:shadow-xl transition-all hover:scale-105">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="bg-blue-500 p-3 rounded-xl">
                        <Droplets className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-gray-600 font-semibold text-lg">Humidité</span>
                    </div>
                    <p className="text-4xl font-black text-gray-800">
                      {currentWeather.main.humidity}%
                    </p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 p-6 rounded-2xl shadow-md hover:shadow-xl transition-all hover:scale-105">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="bg-cyan-500 p-3 rounded-xl">
                        <Wind className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-gray-600 font-semibold text-lg">Vent</span>
                    </div>
                    <p className="text-4xl font-black text-gray-800">
                      {Math.round(currentWeather.wind.speed * 3.6)}
                      <span className="text-2xl ml-1">km/h</span>
                    </p>
                  </div>
                  
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl shadow-md hover:shadow-xl transition-all hover:scale-105">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="bg-purple-500 p-3 rounded-xl">
                        <Cloud className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-gray-600 font-semibold text-lg">Ressenti</span>
                    </div>
                    <p className="text-4xl font-black text-gray-800">
                      {Math.round(currentWeather.main.feels_like)}°C
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-6 rounded-2xl shadow-md hover:shadow-xl transition-all hover:scale-105">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="bg-amber-500 p-3 rounded-xl">
                        <Eye className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-gray-600 font-semibold text-lg">Visibilité</span>
                    </div>
                    <p className="text-4xl font-black text-gray-800">
                      {(currentWeather.visibility / 1000).toFixed(1)}
                      <span className="text-2xl ml-1">km</span>
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-rose-50 to-rose-100 p-6 rounded-2xl shadow-md hover:shadow-xl transition-all hover:scale-105">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="bg-rose-500 p-3 rounded-xl">
                        <Gauge className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-gray-600 font-semibold text-lg">Pression</span>
                    </div>
                    <p className="text-4xl font-black text-gray-800">
                      {currentWeather.main.pressure}
                      <span className="text-2xl ml-1">hPa</span>
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl shadow-md hover:shadow-xl transition-all hover:scale-105">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="bg-green-500 p-3 rounded-xl">
                        <Cloud className="w-7 h-7 text-white" />
                      </div>
                      <span className="text-gray-600 font-semibold text-lg">Nuages</span>
                    </div>
                    <p className="text-4xl font-black text-gray-800">
                      {currentWeather.clouds.all}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Graphique température avec Area Chart */}
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-8 mb-8 hover:shadow-3xl transition-all">
              <h3 className="text-3xl font-black text-gray-800 mb-6 flex items-center gap-3">
                <div className="w-2 h-10 bg-gradient-to-b from-red-500 to-blue-500 rounded-full"></div>
                Évolution des températures
              </h3>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={forecast}>
                  <defs>
                    <linearGradient id="colorMax" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorMin" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '14px', fontWeight: 'bold' }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: '14px', fontWeight: 'bold' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: 'none', 
                      borderRadius: '12px', 
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                      fontWeight: 'bold'
                    }} 
                  />
                  <Legend wrapperStyle={{ fontSize: '14px', fontWeight: 'bold' }} />
                  <Area type="monotone" dataKey="tempMax" stroke="#ef4444" fillOpacity={1} fill="url(#colorMax)" name="Max °C" strokeWidth={3} />
                  <Area type="monotone" dataKey="tempMin" stroke="#06b6d4" fillOpacity={1} fill="url(#colorMin)" name="Min °C" strokeWidth={3} />
                  <Line type="monotone" dataKey="temp" stroke="#3b82f6" name="Moyenne °C" strokeWidth={3} dot={{ fill: '#3b82f6', r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Graphique humidité modernisé */}
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-8 mb-8 hover:shadow-3xl transition-all">
              <h3 className="text-3xl font-black text-gray-800 mb-6 flex items-center gap-3">
                <div className="w-2 h-10 bg-gradient-to-b from-blue-400 to-blue-600 rounded-full"></div>
                Taux d'humidité
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={forecast}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '14px', fontWeight: 'bold' }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: '14px', fontWeight: 'bold' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: 'none', 
                      borderRadius: '12px', 
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                      fontWeight: 'bold'
                    }} 
                  />
                  <Legend wrapperStyle={{ fontSize: '14px', fontWeight: 'bold' }} />
                  <Bar dataKey="humidity" fill="url(#barGradient)" name="Humidité (%)" radius={[12, 12, 0, 0]} />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#60a5fa" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Prévisions cartes redesignées */}
            <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl p-8 hover:shadow-3xl transition-all">
              <h3 className="text-3xl font-black text-gray-800 mb-6 flex items-center gap-3">
                <div className="w-2 h-10 bg-gradient-to-b from-purple-400 to-purple-600 rounded-full"></div>
                Prévisions 5 jours
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                {forecast.map((day, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-br from-blue-50 via-blue-100 to-purple-100 p-6 rounded-2xl text-center shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 border-2 border-blue-200"
                  >
                    <p className="font-black text-gray-800 mb-3 text-lg">{day.date}</p>
                    <div className="flex justify-center mb-3">
                      {getWeatherIcon(day.icon, 'w-20 h-20')}
                    </div>
                    <p className="text-4xl font-black text-gray-800 mb-2">{day.temp}°</p>
                    <p className="text-sm text-gray-600 capitalize font-semibold mb-3">{day.description}</p>
                    <div className="flex justify-center gap-2 text-xs">
                      <span className="bg-blue-500 text-white px-3 py-1 rounded-full font-bold">
                        ↓ {day.tempMin}°
                      </span>
                      <span className="bg-red-500 text-white px-3 py-1 rounded-full font-bold">
                        ↑ {day.tempMax}°
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Footer modernisé */}
        <div className="text-center mt-8 backdrop-blur-sm bg-white/10 rounded-2xl p-6">
          <p className="text-white text-base font-semibold drop-shadow-lg">
            ⚡ Données en temps réel fournies par OpenWeatherMap API
          </p>
        </div>
      </div>
    </div>
  );
}