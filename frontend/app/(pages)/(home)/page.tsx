import Image from "next/image";
import Link from "next/link";
import background from "./background.jpg";
export default function Home() {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Ảnh nền chính */}
      <Image
        src={background}
        alt="Background"
        fill
        priority
        className="object-cover"
      />

      {/* Overlay bằng ảnh */}
      <div className="absolute inset-0">
        <Image
          src="/overlay.jpg"
          alt="Overlay"
          fill
          className="object-cover opacity-40 blur-sm scale-110"
        />
      </div>

      {/* Nội dung */}
      <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-4">
        <h1
          className="text-[#fde68a] text-5xl md:text-6xl font-bold mb-6 fade-up"
          style={{
            animationDelay: "0s",
            textShadow: "0 0 12px rgba(124,45,18,0.8)",
          }}
        >
          Osiris đồng hành cùng bạn
        </h1>

        <p
          className="text-[#fff7ed] text-lg md:text-2xl mb-8 fade-up"
          style={{
            animationDelay: "0.3s",
            textShadow: "0 0 10px rgba(124,45,18,0.6)",
          }}
        >
          Cùng Osiris tạo dựng vụ mùa bội thu
        </p>

        <Link href="/plantAI">
          <button
            className="
              bg-[#7c2d12]
              hover:bg-[#92400e]
              text-[#fef3c7]
              font-semibold
              py-3 px-8
              rounded-full
              text-lg
              fade-up
              transition
            "
            style={{
              animationDelay: "0.6s",
              boxShadow: "0 0 20px rgba(124,45,18,0.6)",
            }}
          >
            Bắt đầu
          </button>
        </Link>
      </div>
    </div>
  );
}
