import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("data") as File | null;
    
    if (!file) {
      return NextResponse.json({ error: "Không có file được gửi lên" }, { status: 400 });
    }

    // Chuẩn bị dữ liệu gửi sang n8n
    const n8nFormData = new FormData();
    n8nFormData.append("data", file); 

    // URL của n8n (Dùng Test URL để debug, sau này đổi sang Production URL nếu cần)
    const N8N_URL = "http://localhost:5678/webhook-test/du-doan-benh"; 
    
    const response = await fetch(N8N_URL, {
      method: "POST",
      body: n8nFormData,
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error("n8n Error:", errorText);
        return NextResponse.json({ error: `Lỗi từ n8n: ${response.status}` }, { status: response.status });
    }

    // n8n đã trả về đúng JSON rồi nên ta chỉ cần chuyển tiếp về Frontend
    const data = await response.json();
    return NextResponse.json(data);

  } catch (err: any) {
    console.error("❌ Lỗi Server Next.js:", err);
    return NextResponse.json({ error: "Lỗi nội bộ Server: " + err.message }, { status: 500 });
  }
}