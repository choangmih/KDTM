"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Leaf, BookOpen, Calendar, FileText, ArrowLeft } from "lucide-react";

export default function AddCropPage() {
  const router = useRouter();
  const [cropData, setCropData] = useState({
    name: "",
    scientificName: "",
    startDate: "",
    expectedHarvest: "",
    note: "",
  });

  const handleSave = async () => {
    try {
      const res = await fetch("http://localhost:3003/crops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cropData),
      });
      if (!res.ok) throw new Error("Lỗi tạo cây trồng");
      router.push("/harvest");
    } catch (err) {
      console.error(err);
      alert("Không thể lưu cây trồng");
    }
  };

  // Màu chủ đạo
  const BRAND_COLOR = "#5D4037"; // Nâu đất

  return (
    <div className="min-h-screen bg-[#fdf8f6] flex items-center justify-center p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-md border border-[#5D4037]/20">
        <h2 className="text-2xl font-bold text-[#5D4037] mb-6 text-center flex items-center justify-center gap-2">
           🌿 Thêm cây trồng mới
        </h2>

        <div className="space-y-4">
          {/* Tên cây */}
          <div className="flex items-center border border-gray-300 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-[#5D4037]/50 transition">
            <Leaf className="w-5 h-5 text-[#5D4037] mr-2" />
            <input
              className="w-full focus:outline-none bg-transparent placeholder-gray-400 text-gray-800"
              placeholder="Tên cây (Ví dụ: Lúa nếp cái)"
              value={cropData.name}
              onChange={(e) => setCropData({ ...cropData, name: e.target.value })}
            />
          </div>

          {/* Tên khoa học */}
          <div className="flex items-center border border-gray-300 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-[#5D4037]/50 transition">
            <BookOpen className="w-5 h-5 text-[#5D4037] mr-2" />
            <input
              className="w-full focus:outline-none bg-transparent placeholder-gray-400 text-gray-800"
              placeholder="Tên khoa học"
              value={cropData.scientificName}
              onChange={(e) => setCropData({ ...cropData, scientificName: e.target.value })}
            />
          </div>

          {/* Ngày gieo */}
          <div className="flex items-center border border-gray-300 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-[#5D4037]/50 transition relative">
            <Calendar className="w-5 h-5 text-[#5D4037] mr-2" />
            <div className="w-full">
                <span className="text-xs text-gray-500 absolute -top-2 left-2 bg-white px-1">Ngày gieo trồng</span>
                <input
                className="w-full focus:outline-none bg-transparent text-gray-800"
                type="date"
                value={cropData.startDate}
                onChange={(e) => setCropData({ ...cropData, startDate: e.target.value })}
                />
            </div>
          </div>

          {/* Ngày thu hoạch */}
          <div className="flex items-center border border-gray-300 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-[#5D4037]/50 transition relative">
            <Calendar className="w-5 h-5 text-[#5D4037] mr-2" />
            <div className="w-full">
                <span className="text-xs text-gray-500 absolute -top-2 left-2 bg-white px-1">Dự kiến thu hoạch</span>
                <input
                className="w-full focus:outline-none bg-transparent text-gray-800"
                type="date"
                value={cropData.expectedHarvest}
                onChange={(e) => setCropData({ ...cropData, expectedHarvest: e.target.value })}
                />
            </div>
          </div>

          {/* Ghi chú */}
          <div className="flex items-start border border-gray-300 rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-[#5D4037]/50 transition">
            <FileText className="w-5 h-5 text-[#5D4037] mr-2 mt-1" />
            <textarea
              className="w-full focus:outline-none bg-transparent text-gray-800 resize-none placeholder-gray-400"
              placeholder="Ghi chú thêm..."
              value={cropData.note}
              onChange={(e) => setCropData({ ...cropData, note: e.target.value })}
              rows={4}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-8">
          <button
            className="flex items-center gap-1 bg-gray-100 hover:bg-gray-200 text-gray-600 px-5 py-2 rounded-lg transition-all"
            onClick={() => router.push("/harvest")}
          >
            Hủy
          </button>
          <button
            className="flex items-center gap-2 bg-[#5D4037] hover:opacity-90 text-white px-6 py-2 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            onClick={handleSave}
          >
            🌱 Lưu cây trồng
          </button>
        </div>
      </div>
    </div>
  );
}