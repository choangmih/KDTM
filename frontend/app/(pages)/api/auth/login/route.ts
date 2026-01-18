import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = "bi-mat-cua-ban-123"; // Nên để trong file .env

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    await connectDB();

    // 1. Tìm user
    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "Email không tồn tại" }, { status: 400 });
    }

    // 2. So sánh mật khẩu
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: "Sai mật khẩu" }, { status: 400 });
    }

    // 3. Tạo Token (Vé vào cửa)
    const token = jwt.sign(
      { userId: user._id, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "1d" } // Hết hạn sau 1 ngày
    );

    // Trả về token và thông tin user
    return NextResponse.json({ 
      token, 
      user: { name: user.name, email: user.email, role: user.role, farmName: user.farmName } 
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}