"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, Loader2, LogIn } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Đăng nhập thất bại");
      }

      // 1. Lưu Token vào localStorage (Quan trọng)
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // 2. Chuyển hướng về trang chủ hoặc trang quản lý
      // alert(`Chào mừng ${data.user.name} trở lại!`);
      router.push("/"); // Hoặc "/harvest" tùy bạn
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#5D4037]/10 to-orange-100 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-orange-100"
      >
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <div className="bg-[#5D4037] p-3 rounded-full text-white">
              <LogIn className="w-6 h-6" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-[#5D4037]">Đăng nhập</h1>
          <p className="text-gray-500 text-sm mt-1">Chào mừng bà con quay trở lại!</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Email */}
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
            <input
              name="email"
              type="email"
              required
              placeholder="Email"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-[#5D4037] focus:ring-2 focus:ring-orange-200 outline-none transition-all"
              onChange={handleChange}
            />
          </div>

          {/* Mật khẩu */}
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
            <input
              name="password"
              type="password"
              required
              placeholder="Mật khẩu"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:border-[#5D4037] focus:ring-2 focus:ring-orange-200 outline-none transition-all"
              onChange={handleChange}
            />
          </div>

          <div className="text-right">
             <a href="#" className="text-sm text-[#5D4037] hover:underline">Quên mật khẩu?</a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#5D4037] hover:bg-[#4a332a] text-white font-bold py-3 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-70 flex justify-center items-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : "Đăng nhập"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          Chưa có tài khoản?{" "}
          <Link href="/dang-ky" className="text-[#5D4037] font-semibold hover:underline">
            Tạo tài khoản mới
          </Link>
        </div>
      </motion.div>
    </div>
  );
}