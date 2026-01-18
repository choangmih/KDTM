import Link from "next/link";
import { FaFacebookF, FaTwitter, FaInstagram } from "react-icons/fa";

export default function Footer() {
  return (
    // Đã đổi màu nền sang màu nâu (#5D4037)
    <footer className="bg-[#5D4037] text-white pt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Upper section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Logo / Trang chủ */}
          <div>
            {/* Đổi màu hover sang cam nhạt */}
            <Link href="/" className="text-2xl font-bold hover:text-orange-200 transition-colors">
              🌱 MyProject
            </Link>
            <p className="mt-2 text-sm text-gray-200">Quản lý cây xanh thông minh</p>
          </div>

          {/* Link nhanh */}
          <div>
            <h3 className="font-semibold mb-4 text-orange-100">Liên kết nhanh</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="hover:text-orange-200 hover:underline">Trang chủ</Link></li>
              <li><Link href="/ban-do" className="hover:text-orange-200 hover:underline">Bản đồ & Thời tiết</Link></li>
              <li><Link href="/chatgpt" className="hover:text-orange-200 hover:underline">Trợ lý Osiris</Link></li>
              <li><Link href="/chi-tiet-cay" className="hover:text-orange-200 hover:underline">Quản lý vụ mùa</Link></li>
            </ul>
          </div>

          {/* Đăng nhập / Đăng ký */}
          <div>
            <h3 className="font-semibold mb-4 text-orange-100">Tài khoản</h3>
            <ul className="space-y-2">
              <li><Link href="/dang-nhap" className="hover:text-orange-200 hover:underline">Đăng nhập</Link></li>
              <li><Link href="/dang-ky" className="hover:text-orange-200 hover:underline">Đăng ký</Link></li>
            </ul>
          </div>

          {/* Thông tin liên hệ */}
          <div>
            <h3 className="font-semibold mb-4 text-orange-100">Liên hệ</h3>
            <p>Email: <a href="mailto:info@myproject.com" className="hover:text-orange-200 underline">info@myproject.com</a></p>
            <p>Hotline: <a href="tel:+84090000000" className="hover:text-orange-200 underline">0900 000 000</a></p>
            <div className="flex gap-3 mt-4">
              {/* Đổi màu hover icon */}
              <a href="#" className="hover:text-orange-200 transition-colors"><FaFacebookF /></a>
              <a href="#" className="hover:text-orange-200 transition-colors"><FaTwitter /></a>
              <a href="#" className="hover:text-orange-200 transition-colors"><FaInstagram /></a>
            </div>
          </div>
        </div>

        {/* Divider - Đổi sang màu trắng mờ */}
        <div className="border-t border-white/20"></div>

        {/* Bottom section */}
        <div className="mt-6 text-center text-sm text-gray-300 pb-10">
          © {new Date().getFullYear()} MyProject. Bản quyền thuộc về Tanki.
        </div>
      </div>
    </footer>
  );
}