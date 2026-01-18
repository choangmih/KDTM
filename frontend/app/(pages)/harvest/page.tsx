"use client";
import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Leaf, Cloud, Activity, NotebookPen } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useRouter } from "next/navigation";

export default function CropManager() {
  // SỬA LỖI 1: Thêm <any[]> cho crops
  const [crops, setCrops] = useState<any[]>([]);
  
  const router = useRouter();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [selectedCrop, setSelectedCrop] = useState<any>(null);
  
  // SỬA LỖI 2 (Lỗi bạn vừa gặp): Thêm <any[]> cho logs
  const [logs, setLogs] = useState<any[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editData, setEditData] = useState<any>({});

  // Mã màu chủ đạo (Màu Navbar)
  const BRAND_COLOR = "#5D4037";

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const res = await fetch('http://localhost:3003/crops');
        if (!res.ok) throw new Error('Network response was not ok');
        const data = await res.json();
        setCrops(data);
        if (data.length > 0 && !selectedCrop) {
            setSelectedCrop(data[0]);
        }
      } catch (err) {
        console.error('Lỗi fetch crops:', err);
      }
    };
    fetchCrops();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Tính tiến độ dựa trên ngày gieo và thu hoạch ---
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const calculateProgress = (crop : any) => {
    if (!crop.startDate || !crop.expectedHarvest) return 0;
    const start = new Date(crop.startDate).getTime();
    const end = new Date(crop.expectedHarvest).getTime();
    const now = Date.now();
    if (now < start) return 0;
    if (now >= end) return 100;
    return Math.round(((now - start) / (end - start)) * 100);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateStatusByProgress = (progress: any) => {
    if (progress === 0) return "Chưa gieo";
    if (progress < 25) return "Mới gieo";
    if (progress < 50) return "Sinh trưởng sớm";
    if (progress < 75) return "Đang sinh trưởng";
    if (progress < 100) return "Gần thu hoạch";
    return "Đã thu hoạch";
  };

  // --- Lấy dữ liệu thời tiết ---
  const fetchWeather = async (lat = 21.0285, lon = 105.8542) => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_WEATHER_KEY;
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=vi`
      );
      const data = await res.json();
      return {
        temp: data.main.temp,
        humidity: data.main.humidity,
        rain: data.rain?.["1h"] || 0,
        description: data.weather[0]?.description || "Không có dữ liệu",
      };
    } catch (err) {
      console.error("Lỗi lấy thời tiết:", err);
      return { temp: 0, humidity: 0, rain: 0, description: "Lỗi API" };
    }
  };

  // --- Hàm định dạng ngày ---
  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return date.toLocaleDateString("vi-VN", {
      weekday: "short", 
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  };

  // --- Cập nhật tiến độ & trạng thái mỗi phút ---
  useEffect(() => {
    const updateAllProgress = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setCrops((prev: any[]) =>
        prev.map(c => {
          const newProgress = calculateProgress(c);
          return { ...c, progress: newProgress, status: updateStatusByProgress(newProgress) };
        })
      );
    };
    if(crops.length > 0) updateAllProgress();
    const interval = setInterval(updateAllProgress, 60000);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crops.length]); 

  // --- Cập nhật thời tiết cho cây chọn ---
  useEffect(() => {
    const updateWeather = async () => {
      if (!selectedCrop) return;
      const weather = await fetchWeather();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setCrops((prev: any[]) => prev.map(c => (c.id === selectedCrop.id ? { ...c, weather } : c)));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setSelectedCrop((prev: any) => ({...prev, weather}));
    };
    
    updateWeather();
    const interval = setInterval(updateWeather, 3600000);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCrop?.id]); 

  // --- Nhật ký ---
  const addLog = () => {
    const action = prompt("Hành động (Bón phân, tưới nước...):");
    if (!action) return;
    const note = prompt("Ghi chú chi tiết:") || "";
    const date = new Date().toISOString().split("T")[0];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setLogs((prev: any[]) => [{ id: Date.now(), action, note, date }, ...prev]);
  };

  // --- Popup chỉnh sửa ---
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const openEditModal = (crop: any) => { setEditData({ ...crop }); setIsModalOpen(true); };
  
  const saveEdit = async () => {
    try {
      const res = await fetch(`http://localhost:3003/crops/${editData._id}`, {
        method: "PUT", 
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData)
      });
      if (!res.ok) throw new Error("Lỗi cập nhật dữ liệu");

      const updatedCrop = await res.json();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setCrops((prev: any[]) => prev.map(c => c._id === updatedCrop._id ? updatedCrop : c));
      setSelectedCrop(updatedCrop);
      setIsModalOpen(false);

    } catch (err) {
      console.error("Lỗi khi lưu cây:", err);
      alert("Không thể lưu cây trồng. Xem console để biết lỗi.");
    }
  };

  // --- Xóa cây ---
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const deleteCrop = async (_id: any) => {
    if (!confirm("Xóa cây trồng này?")) return;
    try {
      const res = await fetch(`http://localhost:3003/crops/${_id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error("Xóa thất bại");
      
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const newList = crops.filter((c: any) => c._id !== _id);
      setCrops(newList);
      setSelectedCrop(newList[0] || null);
    } catch (err) {
      console.error(err);
      alert("Không thể xóa cây trồng. Xem console để biết lỗi.");
    }
  };


  // --- Biểu đồ năng suất ---
  const yieldData = [
    { month: "Tháng 1", yield: 0 },
    { month: "Tháng 2", yield: 1 },
    { month: "Tháng 3", yield: 2.5 },
    { month: "Tháng 4", yield: 4.8 },
    { month: "Tháng 5", yield: selectedCrop?.yieldPredicted || 6 },
  ];


  return (
    <div className="flex h-screen bg-gray-100">
      {/* Danh sách cây trồng */}
      <div className="w-1/3 bg-white border-r border-gray-200 p-4 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-[#5D4037]">🌿 Danh sách cây trồng</h2>
          <button
            onClick={() => router.push("/harvest/add")}
            className="flex items-center gap-1 bg-[#5D4037] hover:opacity-90 text-white px-3 py-1 rounded-lg transition-all"
          >
            <Plus size={16}/> Thêm
          </button>
        </div>
        <ul className="space-y-2 overflow-y-auto">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {crops.map((crop: any, index) => (
            <li key={index} onClick={() => setSelectedCrop(crop)}
              className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                selectedCrop?._id === crop._id 
                  ? "bg-[#5D4037]/10 text-[#5D4037] font-medium" 
                  : "hover:bg-gray-100"
              }`}
            >
              <div className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-[#5D4037]" />
                <span>{crop.name}</span>
              </div>
              <span className="text-xs text-gray-500">{crop.status}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Chi tiết cây trồng */}
      <div className="flex-1 p-6 overflow-y-auto">
        {selectedCrop ? (
          <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 max-w-4xl mx-auto space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-[#5D4037] mb-1">{selectedCrop.name}</h2>
              <p className="text-gray-500 italic mb-3">{selectedCrop.scientificName || "Chưa có tên khoa học"}</p>
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div><p className="text-sm text-gray-500">🌱 Ngày gieo</p><p>{formatDate(selectedCrop.startDate) || "—"}</p></div>
                <div><p className="text-sm text-gray-500">🌾 Dự kiến thu hoạch</p><p>{formatDate(selectedCrop.expectedHarvest) || "—"}</p></div>
                <div><p className="text-sm text-gray-500">📊 Trạng thái</p><p>{selectedCrop.status}</p></div>
                <div><p className="text-sm text-gray-500">🌿 Giai đoạn</p><p>{selectedCrop.growthStage || "—"}</p></div>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">📈 Tiến độ sinh trưởng</p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-[#5D4037] h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${selectedCrop.progress || 0}%` }}
                  ></div>
                </div>
                <p className="text-xs text-right text-gray-500 mt-1">{selectedCrop.progress || 0}%</p>
              </div>
            </div>

            {/* Weather Box */}
            <div className="bg-[#5D4037]/5 border border-[#5D4037]/20 rounded-xl p-4">
              <h3 className="font-semibold text-[#5D4037] mb-2 flex items-center gap-2"><Cloud size={18}/> Dữ liệu thời tiết & Dự báo</h3>
              <div className="grid md:grid-cols-3 gap-2 text-sm">
                <p>🌡 Nhiệt độ: <b>{selectedCrop.weather?.temp?.toFixed(1)}°C</b></p>
                <p>💧 Độ ẩm: <b>{selectedCrop.weather?.humidity?.toFixed(0)}%</b></p>
                <p>🌧 Lượng mưa: <b>{selectedCrop.weather?.rain} mm</b></p>
              </div>
              {selectedCrop.weather?.rain > 0 && <p className="text-[#5D4037] text-sm mt-1">💡 Gợi ý: Có mưa, nên tạm ngừng tưới nước hôm nay.</p>}
            </div>

            <div>
              <h3 className="font-semibold text-[#5D4037] mb-2 flex items-center gap-2"><Activity size={18}/> Biểu đồ năng suất dự kiến</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={yieldData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="yield" stroke={BRAND_COLOR} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <h3 className="font-semibold text-[#5D4037] mb-3 flex items-center gap-2"><NotebookPen size={18}/> Nhật ký mùa vụ</h3>
              <button onClick={addLog} className="mb-2 bg-[#5D4037] hover:opacity-90 text-white px-3 py-1 rounded-lg transition-all">➕ Thêm nhật ký</button>
              <ul className="space-y-2 text-sm">
                {logs.length === 0 ? <li className="text-gray-400 italic">Chưa có hoạt động nào.</li> :
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  logs.map((log: any) => <li key={log.id} className="border-b border-gray-200 pb-1">📅 <b>{log.date}</b> – {log.action}: {log.note}</li>)
                }
              </ul>
            </div>

            <div className="flex justify-end gap-2">
              <button onClick={() => openEditModal(selectedCrop)} className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg"><Pencil size={16}/> Cập nhật</button>
              <button onClick={() => deleteCrop(selectedCrop._id)} className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg"><Trash2 size={16}/> Xóa</button>
            </div>
          </div>
        ) : (
          <p className="text-gray-500 italic text-center mt-10">🌿 Hãy chọn một loại cây để xem chi tiết.</p>
        )}
      </div>

      {isModalOpen && selectedCrop && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-6 w-96 shadow-lg relative">
            <button className="absolute top-3 right-3 text-gray-500 hover:text-gray-700" onClick={() => setIsModalOpen(false)}>✖</button>
            <h2 className="text-xl font-bold text-[#5D4037] mb-4">Cập nhật cây trồng</h2>
            <div className="space-y-3">
              <input className="w-full border rounded px-3 py-1" placeholder="Tên cây" value={editData.name || ""} onChange={(e) => setEditData({ ...editData, name: e.target.value })} />
              <input className="w-full border rounded px-3 py-1" placeholder="Tên khoa học" value={editData.scientificName || ""} onChange={(e) => setEditData({ ...editData, scientificName: e.target.value })} />
              <input className="w-full border rounded px-3 py-1" type="date" value={editData.startDate || ""} onChange={(e) => setEditData({ ...editData, startDate: e.target.value })}/>
              <input className="w-full border rounded px-3 py-1" type="date" value={editData.expectedHarvest || ""} onChange={(e) => setEditData({ ...editData, expectedHarvest: e.target.value })}/>
              <input className="w-full border rounded px-3 py-1" placeholder="Trạng thái" value={editData.status || ""} onChange={(e) => setEditData({ ...editData, status: e.target.value })} />
              <input className="w-full border rounded px-3 py-1" placeholder="Giai đoạn phát triển" value={editData.growthStage || ""} onChange={(e) => setEditData({ ...editData, growthStage: e.target.value })} />
              <input className="w-full border rounded px-3 py-1" placeholder="Tiến độ (%)" type="number" value={editData.progress || 0} onChange={(e) => setEditData({ ...editData, progress: parseInt(e.target.value) || 0 })} />
              <textarea className="w-full border rounded px-3 py-1" placeholder="Ghi chú" value={editData.note || ""} onChange={(e) => setEditData({ ...editData, note: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button className="bg-gray-300 hover:bg-gray-400 px-3 py-1 rounded" onClick={() => setIsModalOpen(false)}>Hủy</button>
              <button className="bg-[#5D4037] hover:opacity-90 text-white px-3 py-1 rounded" onClick={saveEdit}>Lưu</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}