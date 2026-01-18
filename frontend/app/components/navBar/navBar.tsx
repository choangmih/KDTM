"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, User as UserIcon } from "lucide-react";

type UserType = {
  name: string;
  email: string;
  role: string;
};

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { href: "/plantAI", label: "Osiris" },
    { href: "/explore", label: "Bản đồ" },
    { href: "/stats", label: "Thống kê" },
    { href: "/weather", label: "Thời tiết" },
    { href: "/harvest", label: "Quản lý vụ mùa" },
    { href: "/plantDiseases", label: "Chuẩn đoán bệnh cây" },
  ];

  const isActive = (href: string) => pathname === href;

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Lỗi đọc user từ storage", e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/dang-nhap");
    router.refresh();
  };

  return (
    <header
      className="
        w-full sticky top-0 z-50
        bg-[#7c2d12]/95 backdrop-blur-lg shadow-lg
        text-[#fef3c7] transition-all
      "
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* --- PHẦN 1: TRÁI (LOGO) --- */}
          <div className="flex-shrink-0 flex items-center">
            <Link
              href="/"
              className="flex items-center gap-2 font-bold text-xl hover:text-[#fde68a] transition"
            >
              🌾 Trang chủ
            </Link>
          </div>

          {/* --- PHẦN 2: GIỮA (MENU LINKS - Desktop only) --- */}
          {/* flex-1: chiếm hết khoảng trống, justify-center: căn giữa nội dung */}
          <nav className="hidden md:flex flex-1 items-center justify-center gap-6 lg:gap-8 px-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  relative transition text-sm font-medium whitespace-nowrap
                  hover:text-[#fde68a]
                  ${
                    isActive(item.href)
                      ? "text-[#fde68a] after:absolute after:-bottom-1 after:left-0 after:w-full after:h-0.5 after:bg-[#fde68a]"
                      : ""
                  }
                `}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* --- PHẦN 3: PHẢI (AUTH / USER - Desktop only) --- */}
          <div className="hidden md:flex items-center justify-end flex-shrink-0 gap-4">
            {user ? (
              // ĐÃ ĐĂNG NHẬP
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold flex items-center gap-2 text-[#fde68a] bg-[#fde68a]/10 px-3 py-1.5 rounded-full border border-[#fde68a]/20">
                  <UserIcon className="w-4 h-4" />
                  {user.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="p-2 hover:bg-red-500/20 rounded-full transition text-red-200 hover:text-red-100"
                  title="Đăng xuất"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              // CHƯA ĐĂNG NHẬP
              <div className="flex items-center gap-3">
                <Link
                  href="/dang-nhap"
                  className="px-3 py-1.5 text-sm font-medium rounded-md border border-[#fde68a]/70 hover:bg-[#fde68a] hover:text-[#7c2d12] transition whitespace-nowrap"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/dang-ky"
                  className="px-3 py-1.5 text-sm font-medium rounded-md bg-[#fde68a] text-[#7c2d12] hover:bg-[#fcd34d] transition shadow-md whitespace-nowrap"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

          {/* --- MOBILE BUTTON (Hiện khi màn hình nhỏ) --- */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setOpen((s) => !s)}
              className="p-2 rounded-md hover:bg-white/20 transition"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {open ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* --- MOBILE MENU --- */}
      <div
        className={`
          md:hidden overflow-hidden transition-all duration-300 ease-in-out
          bg-[#7c2d12] border-t border-[#fde68a]/20 shadow-inner
          ${open ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"}
        `}
      >
        <div className="px-4 pt-2 pb-6 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`
                block px-3 py-3 rounded-md text-base font-medium
                hover:bg-white/10 transition
                ${isActive(item.href) ? "bg-white/20 text-[#fde68a]" : "text-white/90"}
              `}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}

          <div className="border-t border-[#fde68a]/20 my-2 pt-4 mt-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-3 py-2 text-[#fde68a] bg-[#fde68a]/10 rounded-lg">
                  <UserIcon className="w-5 h-5" />
                  <span className="font-bold">{user.name}</span>
                </div>
                <button
                  onClick={() => {
                    handleLogout();
                    setOpen(false);
                  }}
                  className="w-full text-left px-3 py-3 rounded-md flex items-center gap-2 text-red-200 hover:bg-red-500/20 transition"
                >
                  <LogOut className="w-5 h-5" /> Đăng xuất
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 mt-2">
                <Link
                  href="/dang-nhap"
                  className="text-center px-3 py-2.5 rounded-md border border-[#fde68a]/70 text-[#fde68a] hover:bg-[#fde68a] hover:text-[#7c2d12] transition font-semibold"
                  onClick={() => setOpen(false)}
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/dang-ky"
                  className="text-center px-3 py-2.5 rounded-md bg-[#fde68a] text-[#7c2d12] hover:bg-[#fcd34d] transition font-semibold shadow-sm"
                  onClick={() => setOpen(false)}
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}