"use client";

import { useState, useEffect } from "react";
import Map, { Marker, NavigationControl, ViewStateChangeEvent } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Search, MapPin, CloudSun, Loader2, AlertCircle, Wind, Droplets } from "lucide-react";

// 👇 Token Mapbox
const MAPBOX_TOKEN = "pk.eyJ1IjoiY2h1bWluNzgiLCJhIjoiY21raTA4eDFrMG55bTNrcHY2cjh2N2dpMCJ9.Z-RaR3QKqKj8YKCfPsPzGA";

// 👇 KEY MỚI CỦA BẠN ĐÂY (ĐÃ THAY)
const WEATHER_API_KEY = "f53d9f880ded7ad80fe3ea0b3b60b439"; 

interface ForecastDay {
  date: string; weekday: string; avgTemp: number; description: string; icon: string;
}

export default function WeatherPage() {
  const [viewState, setViewState] = useState({ longitude: 105.8342, latitude: 21.0278, zoom: 9 });
  const [searchQuery, setSearchQuery] = useState("");
  const [weather, setWeather] = useState<any>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchWeatherData = async (lat: number, lon: number) => {
    try {
      setLoading(true);
      setErrorMsg(""); 

      // 1. API Thời tiết hiện tại
      const resCurrent = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric&lang=vi`);
      const dataCurrent = await resCurrent.json();
      
      if (Number(dataCurrent.cod) !== 200) {
          // Nếu lỗi 401 thì báo rõ ràng
          if (Number(dataCurrent.cod) === 401) throw new Error("Key API lỗi. Vui lòng kiểm tra lại Key.");
          throw new Error(dataCurrent.message || "Lỗi API thời tiết");
      }
      setWeather(dataCurrent);

      // 2. API Dự báo
      const resForecast = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric&lang=vi`);
      const dataForecast = await resForecast.json();

      if (dataForecast.list && Array.isArray(dataForecast.list)) {
          const grouped: Record<string, any> = {};
          dataForecast.list.forEach((item: any) => {
            const date = new Date(item.dt * 1000).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
            if (!grouped[date]) {
              grouped[date] = { 
                  date, 
                  weekday: new Date(item.dt * 1000).toLocaleDateString("vi-VN", { weekday: "long" }),
                  tempSum: 0, count: 0, 
                  description: item.weather[0].description, 
                  icon: item.weather[0].icon 
              };
            }
            grouped[date].tempSum += item.main.temp;
            grouped[date].count++;
          });

          const dailyData = Object.values(grouped).map((val: any) => ({
            ...val, avgTemp: Math.round(val.tempSum / val.count)
          }));
          setForecast(dailyData.slice(0, 5));
      } else {
          setForecast([]); 
      }

    } catch (err: any) {
      console.error("Lỗi:", err);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Gọi lần đầu
  useEffect(() => {
    fetchWeatherData(viewState.latitude, viewState.longitude);
  }, []);

  const onMoveEnd = (evt: ViewStateChangeEvent) => {
     const { latitude, longitude } = evt.viewState;
     setViewState(prev => ({ ...prev, latitude, longitude, zoom: evt.viewState.zoom }));
     fetchWeatherData(latitude, longitude);
  };

  const handleSearch = async () => {
    if (!searchQuery) return;
    try {
      const res = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchQuery)}.json?access_token=${MAPBOX_TOKEN}`);
      const data = await res.json();
      if (data.features?.length > 0) {
        const [lon, lat] = data.features[0].center;
        setViewState(prev => ({ ...prev, longitude: lon, latitude: lat, zoom: 10 }));
        fetchWeatherData(lat, lon);
      }
    } catch (error) { console.error(error); }
  };

  return (
    <div className="w-full h-screen flex flex-col md:flex-row bg-gray-50">
      <div className="w-full md:w-1/2 h-1/2 md:h-full relative border-r border-gray-200">
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 w-3/4 max-w-sm flex bg-white rounded-full shadow-lg overflow-hidden border">
           <input type="text" className="flex-1 px-4 py-2 outline-none" placeholder="Tìm địa điểm..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearch()} />
           <button onClick={handleSearch} className="bg-[#5D4037] text-white px-4"><Search size={18}/></button>
        </div>
        <Map {...viewState} onMove={evt => setViewState(evt.viewState)} onMoveEnd={onMoveEnd} mapStyle="mapbox://styles/mapbox/streets-v11" mapboxAccessToken={MAPBOX_TOKEN}>
          <NavigationControl position="top-right" />
          <Marker longitude={viewState.longitude} latitude={viewState.latitude} color="#5D4037" />
        </Map>
      </div>

      <div className="w-full md:w-1/2 h-1/2 md:h-full overflow-y-auto bg-white p-6">
         <h1 className="text-2xl font-bold text-[#5D4037] mb-4 flex gap-2"><CloudSun/> Thời tiết Nông vụ</h1>
         
         {loading && <div className="text-center text-gray-500 py-4"><Loader2 className="animate-spin inline mr-2"/> Đang cập nhật...</div>}
         
         {errorMsg && (
             <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4 flex items-center gap-2 border border-red-200">
                 <AlertCircle size={20}/> {errorMsg}
             </div>
         )}
         
         {weather && (
             <div className="bg-gradient-to-br from-[#5D4037] to-[#8d6e63] text-white rounded-xl p-6 shadow-lg mb-6 text-center">
                 <h2 className="text-xl font-bold">{weather.name}</h2>
                 <p className="text-4xl font-bold my-2">{Math.round(weather.main?.temp)}°C</p>
                 <p className="capitalize">{weather.weather?.[0]?.description}</p>
                 <div className="flex justify-center gap-4 mt-4 text-sm">
                    <span><Droplets className="inline w-4 h-4"/> {weather.main?.humidity}%</span>
                    <span><Wind className="inline w-4 h-4"/> {weather.wind?.speed} m/s</span>
                 </div>
             </div>
         )}

         {forecast.length > 0 && (
            <div className="space-y-2">
                <h3 className="font-bold mb-2 text-gray-700">Dự báo 5 ngày:</h3>
                {forecast.map((day, idx) => (
                    <div key={idx} className="flex justify-between p-3 bg-gray-50 rounded-lg border hover:bg-orange-50 transition">
                        <div className="flex items-center gap-3">
                            <img src={`https://openweathermap.org/img/wn/${day.icon}.png`} className="w-8 h-8"/>
                            <div><p className="font-bold text-sm text-gray-800">{day.weekday}</p><p className="text-xs text-gray-500">{day.date}</p></div>
                        </div>
                        <div className="text-right"><p className="font-bold text-[#5D4037]">{day.avgTemp}°C</p><p className="text-xs capitalize text-gray-500">{day.description}</p></div>
                    </div>
                ))}
            </div>
         )}
      </div>
    </div>
  );
}