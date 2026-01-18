// models/User.ts
import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: "owner" }, // Mặc định đăng ký là Chủ Farm
  farmName: { type: String }, // Tên nông trại
  createdAt: { type: Date, default: Date.now },
});

// Nếu model đã tồn tại thì dùng lại, không thì tạo mới
export default mongoose.models.User || mongoose.model("User", UserSchema);