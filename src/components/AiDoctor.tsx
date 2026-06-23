import React, { useState } from "react";
import { MessageSquare, Send, Sparkles, Check, AlertCircle, RefreshCw, Star, Info } from "lucide-react";
import { UserData } from "../types";

interface AiDoctorProps {
  language: "th" | "en";
  user: UserData | null;
  onClose: () => void;
}

export default function AiDoctor({ language, user, onClose }: AiDoctorProps) {
  const [inputText, setInputText] = useState("");
  const [weightText, setWeightText] = useState("");
  const [messages, setMessages] = useState<Array<{
    sender: "user" | "bot";
    text: string;
    triage?: "GREEN" | "YELLOW" | "RED";
    conditions?: string[];
    advice?: string;
  }>>([
    {
      sender: "bot",
      text: language === "th"
        ? "สวัสดีครับ ยินดีต้อนรับสู่ MyDoctor AI Clinic ผมคือปัญญาประดิษฐ์ให้คำปรึกษาอาการเบื้องต้นแบบเรียลไทม์ กรุณากรอกอาการของคุณ เช่น 'ปวดศีรษะตุบๆ ข้างซ้าย มีคลื่นไส้' หรือระบุประวัติเบื้องต้นเพื่อร่วมวิเคราะห์ครับ"
        : "Welcome to MyDoctor AI Clinic. I am your expert medical pre-screening AI assistant. Describe your symptoms (e.g. 'sharp headache, nausea, stiff neck') and let me help analyze with premium safety protocols.",
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentDiagnosis, setRecentDiagnosis] = useState<any>(null);

  const t = (th: string, en: string) => (language === "th" ? th : en);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText;
    setInputText("");
    
    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          language,
          weight: weightText || "none",
          symptomsHistory: user?.fullName ? `Registered: ${user.fullName} ID: ${user.thaiId}` : "Anonymous"
        })
      });

      const data = await response.json();
      
      setMessages((prev) => [...prev, {
        sender: "bot",
        text: data.reply || t("วิเคราะห์เสร็จสิ้น", "Analysis finished"),
        triage: data.triage,
        conditions: data.conditions,
        advice: data.advice
      }]);

      if (data.triage) {
        setRecentDiagnosis({
          triage: data.triage,
          conditions: data.conditions || [],
          advice: data.advice || "",
          timestamp: new Date().toLocaleTimeString("th-TH")
        });
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [...prev, {
        sender: "bot",
        text: t("เนื่องจากระบบหนาแน่น แนะนำปรึกษาหมออายุรกรรมทั่วไปเบื้องต้นทันที หรือโทร 1669 หากเป็นเคสเร่งด่วน", "Connection timed out. For severe systems, dial 1669 or consult normal physician."),
        triage: "YELLOW"
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const getTriageBadge = (lvl?: "GREEN" | "YELLOW" | "RED") => {
    if (!lvl) return null;
    switch (lvl) {
      case "RED":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-rose-50 text-rose-600 border border-rose-200 animate-pulse">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
            {t("ความรุนแรงสูง (EMERGENCY - โทร 1669 ทันที)", "CRITICAL (EMERGENCY - Call 1669)")}
          </span>
        );
      case "YELLOW":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600 border border-amber-200">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            {t("ระมัดระวัง (ควรนัดพบแพทย์โรงพยาบาล)", "MODERATE (Clinic or Normal Booking Advisory)")}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            {t("ระดับเบื้องต้นทั่วไป (ดูแลตัวเองที่บ้านได้)", "MILD / STABLE (Self-recover with Nutrition)")}
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-50 rounded-3xl overflow-hidden border border-slate-200 shadow-2xl max-w-4xl w-full mx-auto flex flex-col md:flex-row h-[600px] animate-fade-in text-slate-800">
      
      {/* Left Info Column */}
      <div className="w-full md:w-80 bg-gradient-to-b from-sky-900 to-sky-950 text-white p-6 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="bg-white/10 p-2 rounded-xl text-yellow-400">
              <Sparkles size={20} />
            </div>
            <div>
              <h3 className="font-bold tracking-tight text-lg">MyDoctor AI</h3>
              <p className="text-[10px] text-sky-200 uppercase tracking-widest font-black">Medical Diagnosis Core</p>
            </div>
          </div>

          <p className="text-xs text-sky-100 leading-relaxed font-light">
            {t(
              "ระบบปัญญาประดิษฐ์ตรวจกรองความรุนแรงความเจ็บไข้ได้ป่วย โดยอ้างอิงข้อมูลวิทยากรการแพทย์และโรคสากล เพื่อเป็นแนวทางเบื้องต้นแก่คุณอย่างปลอดภัย",
              "Advanced generative artificial intelligence that matches symptom indicators with global diagnostic patterns. Your absolute medical safeguard tool."
            )}
          </p>

          <div className="bg-white/10 border border-white/5 p-4 rounded-2xl space-y-2">
            <label className="block text-[10px] tracking-wider font-extrabold uppercase text-sky-200">
              {t("กรอกน้ำหนักคนไข้เพื่อตรวจโภชนาการควบคู่ (กิโลกรัม)", "Symptom Body Weight (Kg)")}
            </label>
            <input
              type="number"
              className="w-full bg-sky-950/60 border border-white/20 rounded-xl px-3 py-2 text-white placeholder-sky-300 text-sm focus:outline-none"
              placeholder="E.g. 68"
              value={weightText}
              onChange={(e) => setWeightText(e.target.value)}
            />
          </div>
          
          <div className="text-[11px] text-sky-200 flex gap-2 items-start bg-sky-800/40 p-3 rounded-xl border border-white/5">
            <Info size={16} className="text-yellow-300 flex-shrink-0 mt-0.5" />
            <p>
              {t(
                "หมายเหตุ: ระบบ AI ทำหน้าที่ประเมินความรุนแรงเพื่อคัดแยกอาการเท่านั้น ไม่สามารถทดแทนแพทย์จริงได้",
                "Disclaimer: AI is programmed to perform symptom triaging. In severe incidents, always proceed to hospital ER."
              )}
            </p>
          </div>
        </div>

        {recentDiagnosis && (
          <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
            <p className="text-xs uppercase font-extrabold text-sky-200 tracking-widest">{t("ข้อมูลคัดกรองล่าสุด", "Diagnostic Capture")}</p>
            <div className="bg-white/5 p-3 rounded-xl space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-sky-300">{recentDiagnosis.timestamp}</span>
                <span className={`text-[10px] font-black uppercase ${recentDiagnosis.triage === "RED" ? "text-red-400" : "text-yellow-400"}`}>
                  {recentDiagnosis.triage}
                </span>
              </div>
              <p className="text-[11px] line-clamp-2 text-white italic">"{recentDiagnosis.advice}"</p>
            </div>
          </div>
        )}
      </div>

      {/* Right Chat Column */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white text-slate-800">
          <div>
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              {t("ตรวจอาการกับ AI เสมือนจริง", "Clinical AI Screening Room")}
            </h4>
            <p className="text-xs text-slate-500">{t("เข้ารหัสความปลอดภัยระดับโรงพยาบาลเอกชนชั้นนำ", "Under strict military AES-256 secure channel")}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-xl p-2">
            &times;
          </button>
        </div>

        {/* Messaging Logs */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`p-4 rounded-2xl max-w-lg shadow-sm space-y-2 ${
                m.sender === "user"
                  ? "bg-sky-600 text-white rounded-br-none"
                  : "bg-slate-100 text-slate-800 rounded-bl-none"
              }`}>
                <p className="text-sm font-medium leading-relaxed whitespace-pre-line">{m.text}</p>
                
                {/* AI specific diagnostic data blocks */}
                {m.sender === "bot" && (m.triage || m.conditions || m.advice) && (
                  <div className="mt-3 pt-3 border-t border-slate-200/60 text-slate-800 space-y-2.5">
                    {m.triage && (
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Triage Threat Level:</span>
                        <div>{getTriageBadge(m.triage)}</div>
                      </div>
                    )}
                    
                    {m.conditions && m.conditions.length > 0 && (
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1">{t("สภาวะโรคที่ควรใส่ใจความเสี่ยง:", "Possible Pathology Matches:")}</span>
                        <div className="flex flex-wrap gap-1.5">
                          {m.conditions.map((cond, cIdx) => (
                            <span key={cIdx} className="bg-sky-50 text-sky-800 border border-sky-200 px-2.5 py-0.5 rounded-lg text-xs font-bold font-sans">
                              {cond}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {m.advice && (
                      <div className="bg-yellow-50/60 border border-yellow-200 p-2.5 rounded-xl text-yellow-950">
                        <span className="text-[10px] uppercase font-bold block mb-0.5">{t("คำแนะนำการรับประทานอาหารและดูแลสุขภาพ:", "Clinical & Dietary Actionable Advice:")}</span>
                        <p className="text-xs font-medium">{m.advice}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 p-4 rounded-2xl rounded-bl-none max-w-sm flex items-center gap-3">
                <RefreshCw className="animate-spin text-sky-600" size={18} />
                <span className="text-xs font-semibold text-slate-500">{t("แพทย์ AI กำลังปรึกษาผลวิเคราะห์อินเตอร์เน็ต...", "Dr. AI is query auditing medical libraries...")}</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Form Footer */}
        <form onSubmit={handleSend} className="p-4 border-t border-slate-100 bg-white flex gap-2">
          <input
            type="text"
            required
            disabled={isLoading}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-sky-500"
            placeholder={t("กรอกอาการป่วยของคุณเพื่อวิเคราะห์ทันที เช่น ปวดท้องด้านขวาล่าง...", "Search symptoms e.g. severe lower right abdomen ache...")}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="bg-sky-900 text-white p-3 rounded-xl hover:bg-sky-950 transition-all flex items-center justify-center"
          >
            <Send size={18} />
          </button>
        </form>
      </div>

    </div>
  );
}
