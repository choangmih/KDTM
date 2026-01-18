// lib/mongodb.ts
import mongoose from "mongoose";

const MONGODB_URI = "mongodb+srv://<username>:<password>@cluster0.mongodb.net/smartfarm"; // Điền connection string của bạn vào đây

if (!MONGODB_URI) {
  throw new Error("Vui lòng khai báo MONGODB_URI");
}

export const connectDB = async () => {
  try {
    if (mongoose.connection.readyState >= 1) return;
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Đã kết nối MongoDB");
  } catch (error) {
    console.error("❌ Lỗi kết nối DB:", error);
  }
};