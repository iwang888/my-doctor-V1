import React, { useState, useEffect } from "react";
import { User, MessageSquare, PlusCircle, Check, Star, Video, Mail, Smartphone, Calendar, ChevronRight } from "lucide-react";
import { Doctor, Appointment } from "../types";

interface DoctorRegistryProps {
  language: "th" | "en";
  doctors: Doctor[];
  onRegisterDoctor: (newDoctor: Omit<Doctor, "id" | "rating" | "available">) => void;
  onBookAppointment: (appointment: Omit<Appointment, "id" | "status">) => void;
  onClose: () => void;
}

export default function DoctorRegistry({ language, doctors, onRegisterDoctor, onBookAppointment, onClose }: DoctorRegistryProps) {
  const [activeTab, setActiveTab] = useState<"list" | "register" | "appointment" | "chat">("list");
  
  // Registration States
  const [docName, setDocName] = useState("");
  const [docNameEn, setDocNameEn] = useState("");
  const [specialty, setSpecialty] = useState("General Medicine");
  const [specialtyTh, setSpecialtyTh] = useState("อายุรกรรมทั่วไป");
  const [hospital, setHospital] = useState("สมิติเวช สุขุมวิท");
  const [hospitalEn, setHospitalEn] = useState("Samitivej Sukhumvit");
  const [successRegister, setSuccessRegister] = useState(false);

  // Booking States
  const [selectedDoc, setSelectedDoc] = useState<Doctor | null>(null);
  const [bookDate, setBookDate] = useState("2026-06-25");
  const [bookTime, setBookTime] = useState("10:30");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [bookingDone, setBookingDone] = useState(false);

  // Chat Room States
  const [activeChatDoc, setActiveChatDoc] = useState<Doctor | null>(null);
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistories, setChatHistories] = useState<Record<string, Array<{ sender: "user" | "doc"; text: string; time: string }>>>({});

  const t = (th: string, en: string) => (language === "th" ? th : en);

  const specialties = [
    { en: "Cardiology", th: "หัวใจและหลอดเลือด" },
    { en: "Pediatrics", th: "กุมารเวชศาสตร์ (เด็ก)" },
    { en: "Orthopedics", th: "กระดูกและข้อ" },
    { en: "General Medicine", th: "อายุรกรรมทั่วไป" },
    { en: "Nutritionist", th: "คลินิกโภชนาการและการจัดการลดน้ำหนัก" }
  ];

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName) return;

    // Pick random avatar for mock Doctor representation
    const avatars = [
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop",
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&h=150&fit=crop",
      "https://images.unsplash.com/photo-1594824813573-246434e33963?w=150&h=150&fit=crop",
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&h=150&fit=crop"
    ];
    const randAvatar = avatars[Math.floor(Math.random() * avatars.length)];

    onRegisterDoctor({
      name: docName,
      nameEn: docNameEn || docName,
      specialty,
      specialtyTh,
      hospital,
      hospitalEn,
      avatar: randAvatar
    });

    setSuccessRegister(true);
    setDocName("");
    setDocNameEn("");
    setTimeout(() => {
      setSuccessRegister(false);
      setActiveTab("list");
    }, 1500);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc || !patientPhone) return;

    onBookAppointment({
      doctorName: selectedDoc.name,
      doctorNameEn: selectedDoc.nameEn,
      specialty: selectedDoc.specialty,
      specialtyTh: selectedDoc.specialtyTh,
      dateTime: `${bookDate} (${bookTime} น.)`,
      email: patientEmail || "user@gmail.com",
      sms: patientPhone
    });

    setBookingDone(true);
    setPatientPhone("");
    setPatientEmail("");
    setTimeout(() => {
      setBookingDone(false);
      setActiveTab("list");
    }, 2000);
  };

  const startChatSuite = (doc: Doctor) => {
    setActiveChatDoc(doc);
    setActiveTab("chat");
    if (!chatHistories[doc.id]) {
      setChatHistories(prev => ({
        ...prev,
        [doc.id]: [
          { sender: "doc", text: t(`สวัสดีครับ ผม ${doc.name} พร้อมให้คำแนะนำปรึกษาสัญญาณวิญญาณและสุขภาพช่วงนี้แล้วครับ มีอาการอย่างไรบ้าง?`, `Hello, I am ${doc.nameEn}. I am ready to advise on your physical wellness symptoms. What diagnostics can I guide today?`), time: "10:00" }
        ]
      }));
    }
  };

  const sendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !activeChatDoc) return;

    const docId = activeChatDoc.id;
    const msgText = chatMessage;
    setChatMessage("");

    const timeStr = new Date().toLocaleTimeString("th-TH", { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: "user" as const, text: msgText, time: timeStr };

    setChatHistories(prev => ({
      ...prev,
      [docId]: [...(prev[docId] || []), userMsg]
    }));

    // Generate responsive doctor auto-advice loop
    setTimeout(() => {
      const responsesTh = [
        "รับทราบครับ จากสัญญาณชีพเบื้องต้น หมอขอแนะนำให้พักผ่อน หลีกเลี่ยงอาหารทะเลดิบ คาร์พ และตรวจระดับความดันครับ",
        "เป็นสภาวะที่พบได้บ่อยครับ ยาที่ดีที่สุดคือจิบนมจืด ดื่มน้ำอุ่น และสามารถทานพาราเซตามอลบรรเทาปวดกล้ามเนื้อทวารหนักชั่วคราวได้ครับ",
        "หากพยาบาลไปถึงบ้าน หมอจะขอให้เขาเจาะวัดระดับกลูโคสก่อนอาหารเช้าด้วย แล้วแชร์รายงานในห้องแชทนี้นะครับ",
        "หมอได้บันทึกประวัติการรักษาสมบูรณ์ลงเซิร์ฟเวอร์เรียบร้อยแล้ว แนะนำสั่งซื้อยาพาราเซตามอลและวิตามินซีตามใบสั่งแพทย์ไปใช้ดูครับ"
      ];
      const responsesEn = [
        "Understood. Based on indicators, rest comfortably, cut down processed sodium, and keep hydrated.",
        "This is highly treatable. Have some warm chamomile tea and a single standard Analgesic if painful.",
        "Once our emergency homecare nurse evaluates you, I will recommend the appropriate physical rehab tests.",
        "I've updated your confidential clinical ledger. Feel free to access the Online Pharmacy block to checkout specified meds."
      ];
      const answer = language === "th" 
        ? responsesTh[Math.floor(Math.random() * responsesTh.length)]
        : responsesEn[Math.floor(Math.random() * responsesEn.length)];

      setChatHistories(prev => ({
        ...prev,
        [docId]: [
          ...(prev[docId] || []),
          { sender: "doc" as const, text: answer, time: timeStr }
        ]
      }));
    }, 1000);
  };

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-2xl max-w-4xl w-full mx-auto flex flex-col h-[620px] animate-fade-in text-slate-800">
      
      {/* Tabs navigation */}
      <div className="bg-sky-950 text-white px-6 py-4 flex flex-col sm:flex-row justify-between items-center border-b border-sky-900 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-sky-300">
            <Video size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-lg tracking-tight">{t("แผนกติดต่อคุณหมอเฉพาะทาง", "Premium Specialized Clinic")}</h3>
            <p className="text-[10px] text-sky-400 font-bold uppercase tracking-wider">{t("เวชระเบียนแบบเรียลไทม์ & คลินิกแชต", "Live Consult Suite & Instant Booking Operations")}</p>
          </div>
        </div>

        <div className="flex bg-sky-900/60 p-1.5 rounded-full border border-sky-800 text-xs gap-1.5">
          <button
            onClick={() => setActiveTab("list")}
            className={`px-3 py-1.5 rounded-full font-bold transition-all ${
              activeTab === "list" ? "bg-white text-sky-950 shadow-md" : "text-sky-200 hover:text-white"
            }`}
          >
            {t("ปรึกษา/นัดหมาย", "Consult & Book")}
          </button>
          <button
            onClick={() => setActiveTab("register")}
            className={`px-3 py-1.5 rounded-full font-bold transition-all ${
              activeTab === "register" ? "bg-white text-sky-950 shadow-md" : "text-sky-200 hover:text-white"
            }`}
          >
            {t("หมอลงทะเบียนใหม่", "Register Doctor")}
          </button>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-grow overflow-y-auto p-6 bg-slate-50">
        
        {/* TAB 1: Doctor List */}
        {activeTab === "list" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs text-slate-500 font-extrabold uppercase">
              <span>{t("รายชื่อแพทย์ประจำการขณะนี้", "Active Hospital Physicians")}</span>
              <span className="text-sky-600 bg-sky-50 px-2 py-1 rounded">{doctors.length} {t("ท่าน", "Doctors")}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {doctors.map((doc) => (
                <div key={doc.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex gap-4 items-start hover:border-sky-300 transition-all">
                  <img src={doc.avatar} alt={doc.name} className="w-14 h-14 rounded-full object-cover border-2 border-sky-100 flex-shrink-0" />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900 truncate text-sm">{language === "th" ? doc.name : doc.nameEn}</h4>
                      <div className="flex items-center text-xs text-yellow-500 font-bold bg-yellow-50/60 px-1.5 py-0.5 rounded">
                        <Star size={10} className="fill-current mr-0.5" />
                        {doc.rating}
                      </div>
                    </div>
                    
                    <p className="text-xs text-sky-700 font-bold mt-0.5">
                      {language === "th" ? doc.specialtyTh : doc.specialty}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate mt-1">
                      🏨 {language === "th" ? doc.hospital : doc.hospitalEn}
                    </p>

                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedDoc(doc);
                          setActiveTab("appointment");
                        }}
                        className="flex-1 bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 py-1.5 rounded-xl font-bold text-xs transition-colors"
                      >
                        {t("จองเวลานัดพบ", "Book Queue")}
                      </button>
                      <button
                        onClick={() => startChatSuite(doc)}
                        className="flex-1 bg-sky-800 hover:bg-sky-900 text-white py-1.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                      >
                        <MessageSquare size={12} />
                        {t("เริ่มปรึกษาด่วน", "Consult Chat")}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: Doctor Registration */}
        {activeTab === "register" && (
          <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-3xl p-6 shadow-md">
            <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <PlusCircle className="text-sky-600" />
              {t("กรอกประวัติคุณหมอร่วมเครือข่าย", "Add Licensed Medical Practitioner")}
            </h4>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("ชื่อ-นามสกุลแพทย์ (ไทย)", "Full Name (Thai)")}</label>
                <input
                  type="text"
                  required
                  placeholder="นพ. กิตติพงษ์ ใจมั่น"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-sky-500"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("ชื่อ-นามสกุลแพทย์ (อังกฤษ)", "Full Name (English)")}</label>
                <input
                  type="text"
                  required
                  placeholder="Dr. Kittipong Jaiman"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-sky-500"
                  value={docNameEn}
                  onChange={(e) => setDocNameEn(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("สาขาแผนกปฏิบัติการ", "Specialized Department")}</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold focus:outline-none"
                    value={specialty}
                    onChange={(e) => {
                      const spec = e.target.value;
                      setSpecialty(spec);
                      const mapped = specialties.find(s => s.en === spec);
                      if (mapped) setSpecialtyTh(mapped.th);
                    }}
                  >
                    {specialties.map(s => <option key={s.en} value={s.en}>{s.en}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("สังกัดโรงพยาบาลภูมิภาค", "Resident Hospital")}</label>
                  <input
                    type="text"
                    required
                    placeholder="บำรุงราษฎร์ สมิติเวช เป็นต้น"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 p-2.5 text-xs font-medium focus:outline-none"
                    value={hospital}
                    onChange={(e) => {
                      setHospital(e.target.value);
                      setHospitalEn(e.target.value + " Hosp");
                    }}
                  />
                </div>
              </div>

              {successRegister && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold p-3 rounded-xl flex items-center gap-2">
                  <Check size={16} />
                  {t("ลงทะเบียนใบอนุญาตเวชกรรมสำเร็จแล้ว!", "Medical License Recorded successfully!")}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-sky-900 hover:bg-sky-950 text-white py-3 rounded-xl font-bold text-sm transition-colors shadow-lg"
              >
                {t("อนุมัติโปรไฟล์แพทย์ในระบบ", "Approve & Publish Doctor License")}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: Booking Form */}
        {activeTab === "appointment" && selectedDoc && (
          <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-3xl p-6 shadow-md">
            <h4 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Calendar className="text-sky-600" />
              {t("จองคิวตรวจพบแพทย์ล่วงหน้า", "Schedule Clinical Doctor Session")}
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              {t("เลือกนัดหมายแพทย์:", "Consulting with:")} <span className="font-bold text-sky-900">{language === "th" ? selectedDoc.name : selectedDoc.nameEn}</span>
            </p>

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("เลือกวันที่ตรวจคิว", "Choose Date")}</label>
                  <input
                    type="date"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-medium focus:outline-none"
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("เลือกเวลาตรวจคิว", "Choose Time Window")}</label>
                  <input
                    type="time"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-medium focus:outline-none"
                    value={bookTime}
                    onChange={(e) => setBookTime(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("ข้อมูลทางจิตแพทย์ / รหัสอีเมลรับตรวจ", "E-mail to confirm receipt")}</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 text-slate-400" size={16} />
                  <input
                    type="email"
                    required
                    placeholder="example@mydoctor.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium focus:outline-none focus:border-sky-500"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("เบอร์โทรศัพท์เพื่อตรวจ SMS ยืนยันคิว", "Phone Number to trigger SMS notification")}</label>
                <div className="relative">
                  <Smartphone className="absolute left-3 top-3.5 text-slate-400" size={16} />
                  <input
                    type="tel"
                    required
                    placeholder="08X-XXX-XXXX"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium focus:outline-none focus:border-sky-500"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                  />
                </div>
              </div>

              {bookingDone && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold p-3 rounded-xl flex items-center gap-2">
                  <Check size={16} />
                  {t("นัดหมายยืนยันสำเร็จ! ระบบส่งรหัสใบรับแพทย์ทาง Email และ SMS เรียบร้อยแล้ว", "Successfully scheduled! Secure codes generated to SMS & Email.")}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("list")}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-bold text-xs transition-all"
                >
                  {t("ย้อนกลับ", "Back")}
                </button>
                <button
                  type="submit"
                  className="flex-grow bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold text-xs transition-all shadow-md"
                >
                  {t("ยืนยันนัดคิวผ่านระบบ SMS & Email", "Confirm Reservation Sync")}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: Instant Live Chat Room with Doctor */}
        {activeTab === "chat" && activeChatDoc && (
          <div className="flex flex-col h-[500px] bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-inner">
            {/* Active Doctor Profile Banner */}
            <div className="bg-slate-100 px-6 py-3 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={activeChatDoc.avatar} alt={activeChatDoc.name} className="w-10 h-10 rounded-full object-cover border-2 border-emerald-400" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{language === "th" ? activeChatDoc.name : activeChatDoc.nameEn}</h4>
                  <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                    {t("แพทย์พร้อมให้คำปรึกษาแบบสด", "Physician Consultant Live Online")}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setActiveTab("list")}
                className="text-xs bg-slate-200 text-slate-700 px-3 py-1 rounded-full font-bold hover:bg-slate-300"
              >
                {t("ออกจากห้องสนทนา", "Exit Room")}
              </button>
            </div>

            {/* Chat message logs */}
            <div className="flex-1 p-4 bg-slate-50 overflow-y-auto space-y-3">
              {(chatHistories[activeChatDoc.id] || []).map((msg, mIdx) => (
                <div key={mIdx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`p-3 rounded-2xl max-w-sm shadow-sm ${
                    msg.sender === "user" ? "bg-sky-600 text-white rounded-br-none" : "bg-white text-slate-800 border border-slate-250 rounded-bl-none"
                  }`}>
                    <p className="text-xs font-semibold leading-relaxed">{msg.text}</p>
                    <span className="text-[9px] text-slate-400 block text-right mt-1 font-mono">{msg.time}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Form actions */}
            <form onSubmit={sendChatMessage} className="p-3 border-t border-slate-200 bg-white flex gap-2">
              <input
                type="text"
                required
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 text-xs font-semibold focus:outline-none focus:border-sky-500"
                placeholder={t("พิมพ์ข้อความปรึกษาคุณหมอช่วงนี้...", "Type your medical symptom query detail...")}
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
              />
              <button
                type="submit"
                className="bg-sky-900 hover:bg-sky-950 text-white px-4 py-2 rounded-xl font-bold text-xs transition-colors"
              >
                {t("ส่ง", "Send")}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
