"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Leaf, Loader2, UploadCloud, Stethoscope } from "lucide-react";

// Type khớp với JSON từ n8n (Tiếng Việt)
type PlantResult = {
  ten_cay: string;
  ten_benh: string;
  nguyen_nhan: string;
  cach_xu_ly: {
    loai_xu_ly: string;
    chi_tiet: string[]; 
  };
};

export default function SmartFarm() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PlantResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePredict = async () => {
    if (!file) {
      alert("🌿 Vui lòng chọn ảnh cây trước khi phân tích!");
      return;
    }

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("data", file);

      // --- SỬA Ở ĐÂY: Đổi đường dẫn thành /api/plantDiseases ---
      // Đường dẫn này sẽ gọi vào file app/(pages)/api/plantDiseases/route.ts
      const response = await fetch("/api/plantDiseases", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const text = await response.text();
        console.error("❌ Lỗi từ server:", text);
        throw new Error(`HTTP ${response.status}: ${text}`);
      }

      const data = await response.json();
      console.log("Dữ liệu n8n trả về:", data);

      if (Array.isArray(data)) {
        setResult(data[0]);
      } else {
        setResult(data);
      }

    } catch (err: any) {
      console.error("❌ Lỗi khi kết nối:", err);
      setError(err.message || "Không thể kết nối tới máy chủ AI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 py-10 px-4">
      <div className="absolute inset-0 -z-10">
        <div className="absolute w-96 h-96 bg-[#5D4037]/10 rounded-full top-[-50px] left-[-50px] animate-blob"></div>
        <div className="absolute w-96 h-96 bg-orange-200/20 rounded-full bottom-[-100px] right-[-50px] animate-blob animation-delay-2000"></div>
        <div className="absolute w-72 h-72 bg-yellow-200/20 rounded-full top-[200px] right-[150px] animate-blob animation-delay-4000"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto text-center"
      >
        <div className="flex justify-center items-center gap-3 mb-6">
          <Stethoscope className="text-[#5D4037] w-10 h-10 animate-bounce" />
          <h1 className="text-4xl font-bold text-[#5D4037]">
            Bác sĩ cây cỏ
          </h1>
        </div>
        
        <p className="text-gray-600 mb-8 text-lg">
          Tải ảnh vấn đề cây trồng để AI phân tích và đưa ra hướng điều trị phù hợp
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
          <div className="w-full sm:w-80 flex flex-col items-center">
            {file && (
              <img
                src={URL.createObjectURL(file)}
                alt="Preview"
                className="mb-3 w-full h-48 object-cover rounded-xl border border-[#5D4037]/20 shadow-md"
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
              className="w-full border border-[#5D4037]/30 rounded-2xl p-3 shadow-sm focus:ring-2 focus:ring-[#5D4037] focus:outline-none transition-all bg-white text-[#5D4037]"
            />
          </div>

          <button
            onClick={handlePredict}
            disabled={loading}
            className="px-6 py-2 bg-[#5D4037] text-white font-semibold rounded-xl hover:opacity-90 flex items-center gap-2 disabled:opacity-60 transition shadow-md"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Đang phân tích...
              </>
            ) : (
              <>
                Phân tích ngay <UploadCloud className="w-5 h-5" />
              </>
            )}
          </button>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm shadow-inner"
          >
            ⚠️ {error}
          </motion.div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-3xl shadow-2xl p-6 border border-[#5D4037]/20 text-left mt-6 overflow-hidden"
          >
            <h2 className="text-2xl font-bold text-[#5D4037] mb-6 text-center">
              🧠 Kết quả phân tích
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-[#5D4037]/5 p-4 rounded-xl border border-[#5D4037]/10 shadow-sm">
                <p className="font-semibold text-[#5D4037] mb-1">Cây:</p>
                <p className="text-gray-800 text-lg">{result.ten_cay}</p>
              </div>

              <div className="bg-[#5D4037]/5 p-4 rounded-xl border border-[#5D4037]/10 shadow-sm">
                <p className="font-semibold text-[#5D4037] mb-1">Bệnh:</p>
                <p className="text-red-600 font-bold text-lg">{result.ten_benh}</p>
              </div>

              <div className="bg-[#5D4037]/5 p-4 rounded-xl border border-[#5D4037]/10 shadow-sm sm:col-span-2">
                <p className="font-semibold text-[#5D4037] mb-1">Nguyên nhân:</p>
                <p className="text-gray-800">{result.nguyen_nhan}</p>
              </div>

              <div className="bg-[#5D4037]/5 p-4 rounded-xl border border-[#5D4037]/10 shadow-sm sm:col-span-2">
                <p className="font-semibold text-[#5D4037] mb-2">
                   Đề xuất xử lý ({result.cach_xu_ly?.loai_xu_ly}):
                </p>
                <ul className="list-disc list-inside text-gray-800 space-y-1">
                  {Array.isArray(result.cach_xu_ly?.chi_tiet) ? (
                    result.cach_xu_ly.chi_tiet.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))
                  ) : (
                    <li>{result.cach_xu_ly?.chi_tiet}</li>
                  )}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 10s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </div>
  );
}