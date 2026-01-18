"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  CircularProgress,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import { motion } from "framer-motion";
import {
  Leaf,
  TrendingUp,
  BarChart3,
  LineChart as LineChartIcon,
  AlertCircle,
  Sprout,
} from "lucide-react";

export default function StatsPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState<"bar" | "line">("bar");

  // Mã màu chủ đạo
  const BRAND_COLOR = "#5D4037";

  // --- Hàm tạo khung dữ liệu chuẩn 12 tháng ---
  const generateFullYearData = (rawData: any[]) => {
    // 1. Tạo mảng 12 tháng mặc định với giá trị 0
    const fullYear = Array.from({ length: 12 }, (_, i) => {
      return {
        month: `Tháng ${i + 1}`,
        value: 0, // Mặc định là 0 vụ
      };
    });

    // 2. Điền dữ liệu thực tế vào khung
    rawData.forEach((item) => {
      if (item.month) {
        // Lấy số tháng từ chuỗi "Tháng X"
        const monthIndex = parseInt(item.month.replace("Tháng ", "")) - 1;
        
        // Nếu tháng hợp lệ (0-11)
        if (monthIndex >= 0 && monthIndex < 12) {
            // Lấy giá trị count (số vụ)
            // Nếu API trả về trường khác count thì sửa ở đây (ví dụ: item.so_vu)
            fullYear[monthIndex].value = item.count || 0; 
        }
      }
    });

    return fullYear;
  };

  // --- Gọi dữ liệu ---
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("http://localhost:5678/webhook/thongke");
        const json = await res.json();

        // Chuẩn hóa đầu vào thành mảng
        const normalized = Array.isArray(json)
          ? json
          : json && typeof json === "object"
          ? [json]
          : [];

        // Xử lý để có đủ 12 tháng
        const processedData = generateFullYearData(normalized);
        setData(processedData);

      } catch (error) {
        console.error("Lỗi tải dữ liệu:", error);
        setData(generateFullYearData([])); // Nếu lỗi vẫn hiện khung 12 tháng rỗng
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const handleChartChange = (_: any, newType: "bar" | "line") => {
    if (newType) setChartType(newType);
  };

  // --- Tính toán tổng quan ---
  const total = data.reduce((sum, d) => sum + (d.value || 0), 0);
  
  // Tìm tháng cao điểm nhất
  const peak = data.length > 0
      ? data.reduce((max, current) => (current.value > max.value ? current : max), data[0])
      : null;

  // Style cho nút Toggle
  const toggleStyle = {
    "&.Mui-selected": {
      backgroundColor: `${BRAND_COLOR} !important`,
      color: "white !important",
    },
    "&.MuiToggleButton-root": {
      color: BRAND_COLOR,
      borderColor: `${BRAND_COLOR}50`,
    },
    "&:hover": {
      backgroundColor: `${BRAND_COLOR}20`,
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 p-8">
      {/* --- Tiêu đề --- */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl font-extrabold text-[#5D4037] flex items-center justify-center gap-3">
          <Leaf className="w-8 h-8 text-[#5D4037] animate-pulse" />
          Thống kê Số vụ mùa (Cả năm)
        </h1>
        <p className="text-gray-600 mt-2 text-lg">
          Biểu đồ hiển thị tần suất gieo trồng trong 12 tháng
        </p>
      </motion.div>

      {/* --- Tổng quan nhanh --- */}
      {!loading && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap justify-center gap-6 mb-10"
        >
          {/* Card Tổng số vụ */}
          <Card className="p-4 bg-white/80 border-[#5D4037]/20 rounded-2xl shadow-md w-60 text-center">
            <p className="text-[#5D4037] font-semibold flex items-center justify-center gap-2">
               <Sprout className="w-4 h-4" /> Tổng số vụ cả năm
            </p>
            <p className="text-3xl font-bold text-[#5D4037] mt-2">{total}</p>
          </Card>

          {/* Card Tháng cao điểm */}
          <Card className="p-4 bg-white/80 border-[#5D4037]/20 rounded-2xl shadow-md w-60 text-center">
            <p className="text-[#5D4037] font-semibold flex items-center justify-center gap-2">
               <TrendingUp className="w-4 h-4" /> Tháng cao điểm
            </p>
            <div className="mt-2">
                <p className="text-xl font-bold text-[#5D4037]">
                {peak && peak.value > 0 ? peak.month : "Chưa có"}
                </p>
                {peak && peak.value > 0 && (
                    <span className="text-sm text-gray-500">({peak.value} vụ)</span>
                )}
            </div>
          </Card>
        </motion.div>
      )}

      {/* --- Nút chuyển đổi loại biểu đồ --- */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex justify-center mb-6"
      >
        <ToggleButtonGroup
          value={chartType}
          exclusive
          onChange={handleChartChange}
          sx={toggleStyle}
        >
          <ToggleButton value="bar">
            <BarChart3 className="w-5 h-5 mr-2" /> Biểu đồ Cột
          </ToggleButton>
          <ToggleButton value="line">
            <LineChartIcon className="w-5 h-5 mr-2" /> Biểu đồ Đường
          </ToggleButton>
        </ToggleButtonGroup>
      </motion.div>

      {/* --- Khu vực Biểu đồ --- */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        <Card className="max-w-6xl mx-auto shadow-2xl rounded-3xl border border-[#5D4037]/20 bg-white/80 backdrop-blur-md">
          <CardContent className="pt-6">
            {loading ? (
              <div className="flex justify-center p-20">
                <CircularProgress sx={{ color: BRAND_COLOR }} />
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={450}>
                {chartType === "bar" ? (
                  <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: BRAND_COLOR, fontSize: 12, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                        tick={{ fill: BRAND_COLOR, fontSize: 12 }} 
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false} // Số vụ phải là số nguyên
                    />
                    <Tooltip
                      cursor={{ fill: '#f1f5f9' }}
                      contentStyle={{
                        backgroundColor: "#fff",
                        borderRadius: "12px",
                        border: `1px solid ${BRAND_COLOR}20`,
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        color: BRAND_COLOR,
                      }}
                      formatter={(value: number) => [`${value} vụ`, "Số lượng"]}
                    />
                    <Bar
                      dataKey="value"
                      fill={BRAND_COLOR}
                      radius={[6, 6, 0, 0]}
                      barSize={40}
                      animationDuration={1500}
                    />
                  </BarChart>
                ) : (
                  <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: BRAND_COLOR, fontSize: 12, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis 
                        tick={{ fill: BRAND_COLOR, fontSize: 12 }} 
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        borderRadius: "12px",
                        border: `1px solid ${BRAND_COLOR}20`,
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        color: BRAND_COLOR,
                      }}
                      formatter={(value: number) => [`${value} vụ`, "Số lượng"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke={BRAND_COLOR}
                      strokeWidth={4}
                      dot={{ r: 6, fill: "#fff", stroke: BRAND_COLOR, strokeWidth: 3 }}
                      activeDot={{ r: 8, fill: BRAND_COLOR }}
                      animationDuration={1500}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* --- Footer nhỏ --- */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="text-center mt-8 text-gray-500 text-sm italic"
      >
        * Dữ liệu hiển thị số lượng vụ mùa được ghi nhận trong từng tháng của năm nay.
      </motion.div>
    </div>
  );
}