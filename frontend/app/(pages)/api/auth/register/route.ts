import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { name, email, password, farmName } = await req.json();

    await connectDB();

    // 1. Kiểm tra user tồn tại chưa
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: "Email này đã được đăng ký" }, { status: 400 });
    }

    // 2. Mã hóa mật khẩu (Tuyệt đối không lưu pass thô)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Tạo user mới (Role mặc định là owner)
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      farmName,
      role: "owner"
    });

    return NextResponse.json({ message: "Đăng ký thành công!", userId: newUser._id });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}