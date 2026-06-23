import React, { useState, useEffect } from "react";
import { User, MessageSquare, Plus, Activity, Heart, Calendar, Phone, MapPin, Send, HelpCircle, CheckCircle2 } from "lucide-react";
import { HomeRequest, UserData } from "../types";

interface HomeCareProps {
  language: "th" | "en";
  user: UserData | null;
  onClose: () => void;
}

export default function HomeCare({ language, user, onClose }: HomeCareProps) {
  const [requests, setRequests] = useState<HomeRequest[]>([]);
  const [activeReqId, setActiveReqId] = useState<string | null>(null);
  
  // Create Request form states
  const [patientName, setPatientName] = useState(user?.fullName || "");
  const [patientNameEn, setPatientNameEn] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [careType, setCareType] = useState("บำบัดฟื้นฟูหลังผ่าตัด");
  const [careTypeEn, setCareTypeEn] = useState("Post-surgery rehabilitation");
  
  const [actionDone, setActionDone] = useState(false);
  const [chatMsg, setChatMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const t = (th: string, en: string) => (language === "th" ? th : en);

  const careOptions = [
    { th: "บำบัดฟื้นฟูหลังผ่าตัด", en: "Post-surgery physical rehab" },
    { th: "กายภาพบำบัดโรคข้อเสื่อมและอัมพฤกษ์", en: "Stroke and osteo-arthritis muscular physical therapy" },
    { th: "ดูแลสุขอนามัย (อาบน้ำ/ป้อนอาหาร/เปลี่ยนสายยางป้อน)", en: "Hygiene & tubes maintenance (NG tube/Foley nurse checks)" },
    { th: "พยาบาลเฝ้าไข้ติดตามผลชีวภาพ 24ชม.", en: "24-Hours professional clinical nursing monitor" }
  ];

  // Fetch initial/stored care requests
  const fetchCareRequests = async () => {
    try {
      const r = await fetch("/api/homecare");
      const d = await r.json();
      if (d.requests) {
        setRequests(d.requests);
        if (d.requests.length > 0 && !activeReqId) {
          setActiveReqId(d.requests[0].id);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCareRequests();
  }, []);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !phone || !address) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/homecare/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName,
          patientNameEn: patientNameEn || patientName,
          type: careType,
          typeEn: careTypeEn,
          phone,
          address
        })
      });
      const data = await res.json();
      if (data.success) {
        setActionDone(true);
        setPatientName("");
        setPatientNameEn("");
        await fetchCareRequests();
        if (data.request) {
          setActiveReqId(data.request.id);
        }
        setTimeout(() => setActionDone(false), 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMsg.trim() || !activeReqId) return;

    const currentMsg = chatMsg;
    setChatMsg("");

    try {
      const res = await fetch(`/api/homecare/${activeReqId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: "patient",
          text: currentMsg
        })
      });
      const data = await res.json();
      if (data.success) {
        // Optimistic refresh
        setRequests(prev => prev.map(req => {
          if (req.id === activeReqId) {
            return { ...req, messages: data.messages };
          }
          return req;
        }));

        // Fetch again after a delay to grab nurse smart auto reply
        setTimeout(async () => {
          await fetchCareRequests();
        }, 1200);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const activeRequest = requests.find(r => r.id === activeReqId);

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-2xl max-w-5xl w-full mx-auto flex flex-col md:flex-row h-[600px] animate-fade-in text-slate-800">
      
      {/* Left Column: Form & History */}
      <div className="w-full md:w-[420px] bg-slate-50 border-r border-slate-200 p-6 overflow-y-auto flex flex-col gap-6">
        <div>
          <div className="flex items-center gap-2 text-rose-600 mb-2">
            <Heart className="fill-current animate-pulse" size={18} />
            <h3 className="font-extrabold text-sm uppercase tracking-wider">{t("บริการดูแลผู้ป่วยติดเตียงถึงบ้าน", "Homebed Critical Nursing Service")}</h3>
          </div>
          <h2 className="text-xl font-bold text-slate-900 leading-tight">
            {t("ส่งคำขอพยาบาลวิชาชีพดูแล 24 ชม.", "Request Private Certified RN Care")}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {t("แผนกตรวจรักษาพยาบาลฉุกเฉินระดับพรีเมียม ประสานร่วมกับการเช็คและสั่งจ่ายยา", "Coordinates directly with clinical physicians and pharmacy drug orders.")}
          </p>
        </div>

        {/* HomeCare Request Submission Form */}
        <form onSubmit={handleCreateRequest} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3.5 shadow-sm">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">{t("ชื่อจริงคนไข้ / ผู้ป่วยติดเตียง", "Patient Name")}</label>
            <input
              type="text"
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
              placeholder={t("นาย สมชาย สุขเกษม", "E.g. Richard Smathers")}
              value={patientName}
              onChange={(e) => {
                setPatientName(e.target.value);
                setPatientNameEn(e.target.value);
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">{t("เบอร์ศัพท์แจ้งญาติ", "Relative Phone")}</label>
              <input
                type="tel"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
                placeholder="081-XXX-XXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">{t("ประเภทสุขศึกษา", "Care Program")}</label>
              <select
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-[11px] font-bold focus:outline-none"
                value={careType}
                onChange={(e) => {
                  const val = e.target.value;
                  setCareType(val);
                  const opt = careOptions.find(o => o.th === val);
                  if (opt) setCareTypeEn(opt.en);
                }}
              >
                {careOptions.map(o => <option key={o.th} value={o.th}>{language === "th" ? o.th : o.en}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">{t("พิกัดสถานที่อยู่อาศัยในการเดินทาง (ผูกกับ GPS)", "GPS Mapped Residence Location")}</label>
            <textarea
              rows={2}
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium focus:outline-none"
              placeholder={t("12/4 ถ.วิภาวดีรังสิต แขวงดินแดง...", "E.g. Room 402, Samitivej Residence...")}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          {actionDone && (
            <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 text-[11px] font-bold p-2 rounded-xl flex items-center gap-1.5">
              <CheckCircle2 size={14} />
              {t("พยาบาลวิชาชีพตอบประสานเรียบร้อย กำลังเดินทาง!", "RN assigned. Care team dispatched with drugs!")}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-rose-600 hover:bg-rose-700 text-white py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-rose-100"
          >
            {submitting ? t("กำลังส่งพิกัด...", "Transmitting GPS...") : t("ส่งคำขอกู้ชีพและพมัดพยาบาลด่วน", "Dispatch Medical Nurse Now")}
          </button>
        </form>

        {/* Existing Service Request Records toggle */}
        <div className="space-y-2">
          <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">{t("คำขอบริการพยาบาลปัจจุบัน", "Care Tickets Queue")}</p>
          <div className="space-y-2">
            {requests.map(req => (
              <button
                key={req.id}
                onClick={() => setActiveReqId(req.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all ${
                  req.id === activeReqId 
                    ? "bg-sky-50 border-sky-300 shadow-sm" 
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-900">{language === "th" ? req.patientName : req.patientNameEn}</span>
                  <span className="bg-sky-100 text-sky-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {language === "th" ? req.statusTh : req.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 truncate">{language === "th" ? req.type : req.typeEn}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Dynamic Healthcare Team Portal */}
      <div className="flex-1 flex flex-col bg-white">
        {activeRequest ? (
          <div className="flex flex-col h-full overflow-hidden">
            
            {/* Header section with Nurse & Doctor Assignee info */}
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-rose-100 rounded-full flex items-center justify-center text-rose-600">
                  <Activity size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    {t("พยาบาลผู้รับผิดชอบเคส: ", "Assigned Case Nurse: ")} 
                    <span className="text-rose-600">{language === "th" ? activeRequest.assignedNurse : activeRequest.assignedNurseEn}</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {t("พยาบาลวิชาชีพเฉพาะทางโรคผู้สูงอายุ สมิติเวช", "Senior Ward Certified Specialist, samitivej")}
                  </p>
                </div>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl font-bold p-2">
                &times;
              </button>
            </div>

            {/* Simulated Live nurse chat workspace */}
            <div className="flex-1 p-6 bg-slate-100 overflow-y-auto space-y-4">
              <div className="text-center">
                <span className="inline-block bg-slate-200/80 text-[10px] text-slate-600 font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  {t("ห้องปรึกษาผู้ป่วยติดเตียงเข้ารหัสความปลอดภัย AES-256", "HOMEBED CLINIC AES-256 ENCRYPTED ROOM")}
                </span>
              </div>

              {activeRequest.messages.map((msg, mIdx) => (
                <div key={mIdx} className={`flex ${msg.sender === "patient" ? "justify-end" : "justify-start"}`}>
                  <div className={`p-4 rounded-2xl max-w-sm shadow-sm space-y-1 ${
                    msg.sender === "patient" 
                      ? "bg-rose-600 text-white rounded-br-none" 
                      : "bg-white text-slate-800 rounded-bl-none"
                  }`}>
                    <p className="text-xs font-bold uppercase text-[9px] opacity-75">
                      {msg.sender === "patient" ? t("ญาติคนไข้", "Patient/Relative") : t("พยาบาลวิชาชีพประจำบ้าน", "Care Nurse Nurse / Doctor")}
                    </p>
                    <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                    <span className="text-[9px] text-right block opacity-60 font-mono">{msg.time}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Input message form with auto medical helper */}
            <form onSubmit={handleSendChat} className="p-4 border-t border-slate-100 bg-white flex gap-2">
              <input
                type="text"
                required
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs font-semibold focus:outline-none focus:border-red-500"
                placeholder={t("สอบถามอาการคนไข้ หรือถามโภชนาการการกินยาย้อนหลัง...", "Inquire home nurse helper about sugar levels or active dosage...")}
                value={chatMsg}
                onChange={(e) => setChatMsg(e.target.value)}
              />
              <button
                type="submit"
                className="bg-rose-600 hover:bg-rose-700 text-white px-5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <Send size={14} />
                {t("ส่ง", "Send")}
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center p-8 bg-slate-50 text-slate-400 text-center">
            <User size={48} className="text-slate-300 animate-pulse mb-3" />
            <h4 className="font-bold text-slate-700">{t("ไม่พบบันทึกการดูแลระบบ", "No Active Nurses Assigned")}</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-xs leading-normal">
              {t("กรอกรายละเอียดชื่อคนไข้ พร้อมพิกัดบ้าน ทางคอลัมน์ซ้ายเพื่อส่งกำลังพยาบาลดูแลด่วน", "Please register your bedridden relative's location on the left dashboard to receive direct assistance.")}
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
