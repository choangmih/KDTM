"use client";

import React, { useState, useEffect, use } from "react";
import { Droplets, MapPin, Info, ArrowLeft, Thermometer, Wind, Cloud, Sprout, Loader2, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

// 👇 KEY MỚI CỦA BẠN (ĐÃ THAY)
const WEATHER_API_KEY = "f53d9f880ded7ad80fe3ea0b3b60b439"; 

interface Farm {
  _id: string;
  name: string;
  location: string;
  description: string;
  image: string;
  latitude: number;
  longitude: number;
}

export default function ExploreID({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [farm, setFarm] = useState<Farm | null>(null);
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [aiSuggestion, setAiSuggestion] = useState("⏳ Đang phân tích...");
  const [errorMsg, setErrorMsg] = useState("");

  // 1. Lấy thông tin nông trại
  useEffect(() => {
    const fetchFarmById = async () => {
      try {
        // 👇 SỬA LẠI THÀNH 'agricultures' (SỐ NHIỀU)
        const res = await fetch(`http://localhost:3003/agricultures/${id}`); 
        
        if (!res.ok) throw new Error("Không tìm thấy nông trại");
        const data = await res.json();
        setFarm(data);
      } catch (error) {
        console.error(error);
        setErrorMsg("Không tải được dữ liệu nông trại.");
        setLoading(false);
      }
    };
    fetchFarmById();
  }, [id]);

  // 2. Lấy thời tiết
  useEffect(() => {
    const fetchWeather = async () => {
      if (!farm) return;
      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${farm.latitude}&lon=${farm.longitude}&appid=${WEATHER_API_KEY}&units=metric&lang=vi`
        );
        const data = await res.json();
        if (Number(data.cod) === 200) {
            setWeather(data);
        }
      } catch (error) {
        console.error("Lỗi thời tiết:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, [farm]);

  // 3. Gọi AI
  useEffect(() => {
    const fetchAISuggestion = async () => {
      if (!weather || !farm) return;
      try {
        const response = await fetch("http://localhost:5678/webhook/chatbot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            farmName: farm.name,
            location: farm.location,
            temperature: weather.main?.temp,
            humidity: weather.main?.humidity,
            windSpeed: weather.wind?.speed,
            condition: weather.weather?.[0]?.description,
          }),
        });
        const data = await response.json();
        if (data && data.output) {
          setAiSuggestion(data.output);
        } else {
            setAiSuggestion("AI chưa có phản hồi cụ thể.");
        }
      } catch (error) {
        setAiSuggestion("⚠️ Không kết nối được AI Server (n8n).");
      }
    };
    fetchAISuggestion();
  }, [weather, farm]);

  if (loading) return <div className="h-screen flex justify-center items-center text-green-600 gap-2"><Loader2 className="animate-spin"/> Đang tải dữ liệu...</div>;
  
  if (errorMsg) return (
    <div className="h-screen flex flex-col justify-center items-center text-red-500 gap-4">
        <div className="flex items-center gap-2"><AlertTriangle/> {errorMsg}</div>
        <button onClick={() => router.back()} className="bg-gray-200 px-4 py-2 rounded text-black">Quay lại</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-green-50 p-6 flex justify-center">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl overflow-hidden relative">
        <button onClick={() => router.back()} className="absolute top-6 left-6 bg-white/80 p-2 rounded-full shadow hover:bg-white z-10"><ArrowLeft size={20} className="text-green-700"/></button>
        
        <div className="h-64 md:h-80 w-full relative">
            <img src={farm?.image || "https://via.placeholder.com/800"} className="w-full h-full object-cover" onError={(e)=>(e.currentTarget.src="https://via.placeholder.com/800")}/>
            <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/70 p-6 pt-20 text-white">
                <h1 className="text-3xl font-bold">{farm?.name}</h1>
                <p className="flex items-center gap-2 text-green-200"><MapPin size={16}/> {farm?.location}</p>
            </div>
        </div>

        <div className="p-6 md:p-8 space-y-8">
            <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                <h3 className="font-bold text-green-800 flex gap-2 mb-2"><Info size={20}/> Giới thiệu</h3>
                <p className="text-gray-700 leading-relaxed">{farm?.description}</p>
            </div>

            <div>
                <h3 className="font-bold text-green-800 flex gap-2 mb-4"><Cloud size={20}/> Thời tiết hiện tại</h3>
                {weather ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <EnvCard icon={<Thermometer/>} label="Nhiệt độ" value={`${Math.round(weather.main?.temp)}°C`} color="text-red-500" bg="bg-red-50"/>
                        <EnvCard icon={<Droplets/>} label="Độ ẩm" value={`${weather.main?.humidity}%`} color="text-blue-500" bg="bg-blue-50"/>
                        <EnvCard icon={<Wind/>} label="Gió" value={`${weather.wind?.speed} m/s`} color="text-teal-500" bg="bg-teal-50"/>
                        <EnvCard icon={<Cloud/>} label="Tình trạng" value={weather.weather?.[0]?.description} color="text-gray-500" bg="bg-gray-100" capitalize/>
                    </div>
                ) : <p className="text-gray-400 italic">Dữ liệu thời tiết chưa sẵn sàng.</p>}
            </div>

            <div className="bg-gradient-to-br from-green-100 to-emerald-50 p-6 rounded-2xl border border-green-200 relative">
                <h3 className="font-bold text-green-800 flex gap-2 mb-2"><Sprout size={20}/> AI Tư vấn Nông nghiệp</h3>
                <p className="text-gray-800 whitespace-pre-line leading-relaxed">{aiSuggestion}</p>
            </div>
        </div>
      </div>
    </div>
  );
}

function EnvCard({ icon, label, value, color, bg, capitalize }: any) {
  return (
    <div className={`${bg} rounded-xl p-4 text-center border border-transparent hover:border-green-200 transition`}>
      <div className={`${color} mb-2 inline-block`}>{icon}</div>
      <p className="text-xs text-gray-500 uppercase font-semibold">{label}</p>
      <p className={`font-bold text-gray-800 ${capitalize ? 'capitalize' : ''}`}>{value}</p>
    </div>
  );
}