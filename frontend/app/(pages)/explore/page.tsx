"use client";

import { useEffect, useState, useRef } from "react";
import Map, { Marker, NavigationControl, Popup, MapRef } from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Search, Loader2, MapPin, User, ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

// 👇 Token & API
const MAPBOX_TOKEN = "pk.eyJ1IjoiY2h1bWluNzgiLCJhIjoiY21raTA4eDFrMG55bTNrcHY2cjh2N2dpMCJ9.Z-RaR3QKqKj8YKCfPsPzGA";
const BACKEND_URL = "http://localhost:3003/agricultures";

interface Farm {
  _id: string;
  name: string;
  image?: string;
  location?: string;
  owner_name?: string;
  longitude: number;
  latitude: number;
}

export default function ExploreMap() {
  const mapRef = useRef<MapRef>(null);

  // Cấu hình vị trí mặc định (Việt Nam)
  const [viewState, setViewState] = useState({
    longitude: 105.8342,
    latitude: 21.0278,
    zoom: 6,
  });

  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Thay thế toàn bộ useEffect cũ bằng đoạn này:
  useEffect(() => {
    const fetchFarms = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(BACKEND_URL);
        const rawData = await res.json();

        let farmList: Farm[] = [];
        if (Array.isArray(rawData)) farmList = rawData;
        else if (rawData.data) farmList = rawData.data;
        else if (rawData.agricultures) farmList = rawData.agricultures;

        // 1. Ép kiểu số cho tọa độ
        const validFarms = farmList.map((item: any) => ({
            ...item,
            latitude: Number(item.latitude),
            longitude: Number(item.longitude),
        })).filter(f => !isNaN(f.latitude) && !isNaN(f.longitude) && f.latitude !== 0);

        // 👇 2. BƯỚC QUAN TRỌNG: Lọc bỏ các nông trại trùng ID
        const uniqueFarms = validFarms.filter((farm, index, self) =>
            index === self.findIndex((t) => (
                t._id === farm._id
            ))
        );

        console.log(`Đã lọc trùng: ${validFarms.length} -> ${uniqueFarms.length} nông trại`);
        setFarms(uniqueFarms);

      } catch (error) {
        console.error("Lỗi tải nông trại:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFarms();
  }, []);
  // 2. Xử lý tìm kiếm địa điểm
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const res = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(searchQuery)}.json?access_token=${MAPBOX_TOKEN}&country=vn`
      );
      const data = await res.json();
      
      if (data.features?.length > 0) {
        const [lon, lat] = data.features[0].center;
        mapRef.current?.flyTo({ center: [lon, lat], zoom: 12, duration: 2000 });
      } else {
        alert("Không tìm thấy địa điểm này tại Việt Nam!");
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="w-full h-screen relative bg-gray-100 overflow-hidden">
      
      {/* 🔍 THANH TÌM KIẾM NỔI */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20 w-11/12 max-w-md">
        <div className="bg-white rounded-full shadow-xl flex items-center p-2 border border-gray-200">
           <Search className="ml-3 text-gray-400" size={20} />
           <input 
             type="text" 
             className="flex-1 px-3 py-2 outline-none text-gray-700 bg-transparent"
             placeholder="Tìm kiếm khu vực (VD: Bắc Ninh)..."
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             onKeyDown={(e) => e.key === "Enter" && handleSearch()}
           />
           {isLoading && <Loader2 className="animate-spin text-green-600 mr-2" size={18} />}
           <button 
             onClick={handleSearch}
             className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-full font-medium transition-colors"
           >
             Tìm
           </button>
        </div>
      </div>

      {/* 🗺️ BẢN ĐỒ */}
      <Map
        ref={mapRef}
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        style={{ width: "100%", height: "100%" }}
        mapStyle="mapbox://styles/mapbox/streets-v11" // Hoặc satellite-streets-v11 nếu thích vệ tinh
        mapboxAccessToken={MAPBOX_TOKEN}
      >
        <NavigationControl position="top-right" showCompass={false} />

        {/* 📍 HIỂN THỊ CÁC NÔNG TRẠI (ĐIỂM XANH) */}
        {farms.map((farm, index) => (
          <Marker
            key={farm._id || index}
            longitude={farm.longitude}
            latitude={farm.latitude}
            anchor="center"
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              mapRef.current?.flyTo({ center: [farm.longitude, farm.latitude], zoom: 14, duration: 1500 });
              setSelectedFarm(farm);
            }}
          >
            <div className="group relative cursor-pointer flex justify-center items-center">
                {/* Vòng tròn xanh chính */}
                <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-lg z-10 group-hover:scale-150 group-hover:bg-green-600 transition-all duration-300"></div>
                
                {/* Hiệu ứng sóng lan tỏa (Pulse) */}
                <div className="absolute w-8 h-8 bg-green-400 rounded-full animate-ping opacity-50"></div>

                {/* Tooltip tên nông trại */}
                <div className="absolute -top-10 bg-white px-3 py-1 rounded-lg text-xs font-bold shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap text-gray-800 -translate-y-2 group-hover:translate-y-0 pointer-events-none">
                    {farm.name}
                    <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45"></div>
                </div>
            </div>
          </Marker>
        ))}

        {/* 📄 POPUP CHI TIẾT */}
        <AnimatePresence>
          {selectedFarm && (
            <Popup
              longitude={selectedFarm.longitude}
              latitude={selectedFarm.latitude}
              anchor="bottom"
              offset={20}
              onClose={() => setSelectedFarm(null)}
              closeOnClick={false}
              maxWidth="320px"
              className="rounded-xl overflow-hidden shadow-2xl"
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="p-0 w-[280px]"
              >
                {/* Ảnh cover */}
                <div className="relative h-36 w-full">
                   <img 
                      src={selectedFarm.image || "https://via.placeholder.com/300"} 
                      className="w-full h-full object-cover rounded-t-lg"
                      onError={(e) => (e.currentTarget.src = "https://via.placeholder.com/300?text=Farm")}
                   />
                   <button 
                     onClick={() => setSelectedFarm(null)}
                     className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-black/70 transition"
                   >
                     <X size={14} />
                   </button>
                   <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-3 pt-8">
                      <h3 className="text-white font-bold text-lg leading-tight">{selectedFarm.name}</h3>
                   </div>
                </div>

                {/* Nội dung */}
                <div className="p-4 bg-white rounded-b-lg">
                   <div className="space-y-3 mb-4">
                      <div className="flex items-start gap-2 text-sm text-gray-600">
                         <MapPin className="text-green-600 w-4 h-4 mt-0.5 flex-shrink-0" />
                         <span>{selectedFarm.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                         <User className="text-green-600 w-4 h-4 flex-shrink-0" />
                         <span>{selectedFarm.owner_name || "Chưa cập nhật"}</span>
                      </div>
                   </div>

                   <Link 
                     href={`/explore/${selectedFarm._id}`}
                     className="flex items-center justify-center gap-2 w-full bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-lg font-semibold transition-all shadow-md hover:shadow-lg text-sm"
                   >
                     Xem chi tiết <ArrowRight size={16} />
                   </Link>
                </div>
              </motion.div>
            </Popup>
          )}
        </AnimatePresence>
      </Map>
    </div>
  );
}