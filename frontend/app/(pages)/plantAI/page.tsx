"use client";

import { useState, useRef, useEffect } from "react";
import { Send, User, Bot, Loader2, Leaf } from "lucide-react";

type Message = {
  sender: "user" | "ai";
  text: string;
};

export default function PlantAI() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { sender: "ai", text: "Xin chào! Tôi là Osiris. Bạn cần giúp gì về cây trồng hôm nay?" }
  ]);
  const [loading, setLoading] = useState(false);
  
  // 👇 1. Thêm State lưu Session ID
  const [sessionId, setSessionId] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Tự động cuộn xuống
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // 👇 2. Tạo Session ID khi mới vào trang (Giữ nguyên ID nếu F5)
  useEffect(() => {
    let storedId = localStorage.getItem("chat_session_id");
    if (!storedId) {
       storedId = Math.random().toString(36).substring(7) + Date.now().toString(); // Tạo ID ngẫu nhiên
       localStorage.setItem("chat_session_id", storedId);
    }
    setSessionId(storedId);
    console.log("🆔 Current Session ID:", storedId);
  }, []);

  const handleSend = async () => {
    if (!message.trim()) return;

    // Hiển thị tin nhắn User
    const userMsg: Message = { sender: "user", text: message };
    setMessages((prev) => [...prev, userMsg]);
    const currentMsg = message;
    setMessage("");
    setLoading(true);

    try {
      console.log("🚀 Đang gửi câu hỏi:", currentMsg);

      // 👇 QUAN TRỌNG: Gửi kèm sessionId sang n8n
      const response = await fetch("http://localhost:5678/webhook-test/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            question: currentMsg,
            sessionId: sessionId // <--- Dòng này sẽ sửa lỗi "No session ID found"
        }),
      });

      const rawText = await response.text();
      console.log("📦 Phản hồi:", rawText);

      if (!response.ok) throw new Error(`Lỗi HTTP ${response.status}`);
      if (!rawText) throw new Error("Phản hồi rỗng.");

      let aiReply = "";
      try {
        const data = JSON.parse(rawText);
        aiReply = data.output || data.result || data.text || JSON.stringify(data);
      } catch (e) {
        aiReply = rawText;
      }

      setMessages((prev) => [...prev, { sender: "ai", text: aiReply }]);

    } catch (error: any) {
      console.error("❌ Lỗi:", error);
      setMessages((prev) => [...prev, { sender: "ai", text: `⚠️ Lỗi: ${error.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col items-center p-4 md:p-6">
      
      {/* Header */}
      <div className="text-center mb-6">
         <h1 className="text-4xl font-bold text-[#5D4037] flex items-center justify-center gap-2">
            <Leaf className="text-green-600" /> Osiris Chatbot
         </h1>
         <p className="text-[#8d6e63] mt-2">Trợ lý ảo chuyên gia về nông nghiệp & cây trồng</p>
         {/* Hiển thị ID nhỏ xíu để debug */}
         <p className="text-xs text-gray-300 mt-1">Session: {sessionId}</p>
      </div>

      {/* Main Chat Box */}
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-[#e7e5e4] flex flex-col h-[75vh] overflow-hidden">
        
        {/* Khu vực tin nhắn */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-50">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-md ${
                  msg.sender === "user" ? "bg-[#5D4037]" : "bg-green-600"
              }`}>
                 {msg.sender === "user" ? <User className="text-white w-6 h-6"/> : <Bot className="text-white w-6 h-6"/>}
              </div>

              <div
                className={`max-w-[75%] px-5 py-3 rounded-2xl text-sm md:text-base leading-relaxed shadow-sm whitespace-pre-line ${
                  msg.sender === "user"
                    ? "bg-[#5D4037] text-white rounded-tr-none"
                    : "bg-white text-gray-800 border border-gray-200 rounded-tl-none"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
             <div className="flex items-start gap-3">
                 <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center shadow-md">
                    <Bot className="text-white w-6 h-6"/>
                 </div>
                 <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-gray-200 shadow-sm flex items-center gap-2 text-gray-500 text-sm">
                    <Loader2 className="animate-spin w-4 h-4" /> Osiris đang suy nghĩ...
                 </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="p-4 bg-white border-t border-gray-200">
          <div className="flex gap-3 items-end max-w-4xl mx-auto bg-gray-100 p-2 rounded-3xl border border-gray-300 focus-within:border-[#5D4037] focus-within:ring-2 focus-within:ring-[#5D4037]/20 transition-all">
            <textarea
              placeholder="Hỏi về cách trồng lúa, sâu bệnh hại cà chua..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-gray-800 placeholder-gray-500 resize-none py-3 px-4 max-h-32"
              value={message}
              onChange={e => setMessage(e.target.value)}
              onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                  }
              }}
              rows={1}
              style={{ minHeight: "50px" }}
            />
            
            <button
              onClick={handleSend}
              disabled={loading || !message.trim()}
              className="h-12 w-12 bg-[#5D4037] text-white rounded-full flex items-center justify-center hover:bg-[#4a332d] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md mb-1 mr-1"
            >
              {loading ? <Loader2 className="animate-spin w-5 h-5"/> : <Send className="w-5 h-5 ml-0.5" />}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}