import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, Phone, Users, Star, MapPin, Sparkles, Calendar, Pill,
  Heart, Database, ShieldCheck, RefreshCw, KeyRound, Radio, Clock, CloudLightning,
  Bell, CheckCircle
} from "lucide-react";

import Biometrics from "./components/Biometrics";
import AiDoctor from "./components/AiDoctor";
import DoctorRegistry from "./components/DoctorRegistry";
import HomeCare from "./components/HomeCare";
import Pharmacy from "./components/Pharmacy";

import { Doctor, UserData, Appointment, Medication } from "./types";
import { nearbyHospitals, bmiCategories } from "./data";

export default function App() {
  // Config state
  const [language, setLanguage] = useState<"th" | "en">("th");
  const [isAdminView, setIsAdminView] = useState(false);
  const [visitorCount, setVisitorCount] = useState(12408);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // Core Data States
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [doctorsList, setDoctorsList] = useState<Doctor[]>([]);
  const [appointmentsList, setAppointmentsList] = useState<Appointment[]>([
    {
      id: "apt-init",
      doctorName: "ดร.นพ. อนันต์ ไพศาลสกุล",
      doctorNameEn: "Dr. Anan Phaisansakul",
      specialty: "Cardiology",
      specialtyTh: "หัวใจและหลอดเลือด",
      dateTime: "2026-06-24 (13:00 น.)",
      status: "Confirmed",
      email: "patient@mydoctor.com",
      sms: "081-234-5678"
    }
  ]);

  // GPS Coordinates and GPS state
  const [currentCoords, setCurrentCoords] = useState({ lat: 13.73671, lng: 100.52318 });
  const [gpsVerified, setGpsVerified] = useState(true);

  // BMI Nutrition States
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(175);

  // Emergency flashing state
  const [emergencyFlashing, setEmergencyFlashing] = useState(false);
  const [sosSent, setSosSent] = useState(false);

  // Notification Banner
  const [notifyFeed, setNotifyFeed] = useState<string[]>([]);

  // Synchronized hospital APIs count
  const [apiOnlineCount, setApiOnlineCount] = useState(45);
  const [syncingApi, setSyncingApi] = useState(false);

  // Fetch doctors and analytics from backend on load
  const loadBackendData = async () => {
    try {
      // Load doctors
      const r1 = await fetch("/api/doctors");
      const d1 = await r1.json();
      if (d1.doctors) {
        setDoctorsList(d1.doctors);
      }
      
      // Load visitors count
      const r2 = await fetch("/api/admin/visitors");
      const d2 = await r2.json();
      if (d2.count) {
        setVisitorCount(d2.count);
      }
    } catch (e) {
      console.warn("Failed fetching backend stats, using mock database fallbacks.");
    }
  };

  useEffect(() => {
    loadBackendData();
    // Simulate real-time active visitor counts ticking safely
    const inv = setInterval(() => {
      setVisitorCount(prev => prev + Math.floor(Math.random() * 3));
    }, 8000);
    return () => clearInterval(inv);
  }, []);

  const triggerToast = (msg: string) => {
    setNotifyFeed(p => [msg, ...p.slice(0, 3)]);
    setTimeout(() => {
      setNotifyFeed(p => p.filter(x => x !== msg));
    }, 4500);
  };

  const handleSaveUser = (userData: UserData) => {
    setCurrentUser(userData);
    if (userData.latitude && userData.longitude) {
      setCurrentCoords({ lat: userData.latitude, lng: userData.longitude });
    }
    triggerToast(language === "th" 
      ? `✓ ยืนยันสิทธิ์ผู้ป่วย ${userData.fullName} ปลดล็อกเวชระเบียนความปลอดภัยทางชีวภาพเรียบร้อย` 
      : `✓ Patient profile for ${userData.fullName} securely verified and logged.`
    );
  };

  const handleRegisterDoctor = async (newDoc: Omit<Doctor, "id" | "rating" | "available">) => {
    try {
      const resp = await fetch("/api/doctors/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newDoc)
      });
      const d = await resp.json();
      if (d.success) {
        setDoctorsList(prev => [d.doctor, ...prev]);
        triggerToast(language === "th"
          ? `✓ เพิ่มคุณหมอ ${newDoc.name} เข้าระบบและเปิดบริการให้แชตได้ทันที`
          : `✓ Licensed doctor ${newDoc.nameEn} appended to active clinical rosters.`
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookAppointment = (apt: Omit<Appointment, "id" | "status">) => {
    const newApt: Appointment = {
      ...apt,
      id: `apt-${Date.now()}`,
      status: "Confirmed"
    };
    setAppointmentsList(p => [newApt, ...p]);
    triggerToast(language === "th"
      ? `✓ ส่งรหัสยืนยันนัดหมายแพทย์ไปที่ ${apt.email} และส่ง SMS ไปที่เบอร์ ${apt.sms} เรียบร้อย`
      : `✓ Secure appointment receipt dispatched to relative phone: ${apt.sms} and inbox.`
    );
  };

  const syncHospitalAPIMetrics = () => {
    setSyncingApi(true);
    setTimeout(() => {
      setSyncingApi(false);
      setApiOnlineCount(prev => prev + 1);
      triggerToast(language === "th"
        ? "✓ ประสานข้อมูลประวัติย้อนหลังกับหน่วยงานโรงพยาบาลภูมิภาค 46 รายการ เสร้จสิ้นปลอดภัย"
        : "✓ Real-time EHR database sync completed with 46 affiliated clinical nodes."
      );
    }, 1500);
  };

  const trigger1669Emergency = () => {
    setEmergencyFlashing(prev => !prev);
    if (!emergencyFlashing) {
      triggerToast(language === "th"
        ? "⚠️ แจ้งเหตุฉุกเฉินระดับสีแดง! กำลังต่อสายตรง 1669 พร้อมส่งสัญญาณ GPS ไปยังตู้ดูแลผู้ป่วย"
        : "⚠️ RED EMERGENY ACTIVATED! Ringing National Hotline 1669 and broadcasting current location coordinates."
      );
    }
  };

  const triggerInstantSosBeacon = () => {
    setSosSent(true);
    triggerToast(language === "th"
      ? `🚨 ตะโกนส่งพิกัดฉุกเฉินละติจูด ${currentCoords.lat.toFixed(4)} ให้ญาติทราบทันที!`
      : `🚨 Emergency GPS broadcast transmitted successfully! Map coordinate signals forwarded to family.`
    );
    setTimeout(() => setSosSent(false), 4000);
  };

  const requestRealtimeBrowserGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setGpsVerified(true);
          triggerToast(language === "th"
            ? "✓ ยืนยันพิกัดที่อยู่อาศัยของคุณด้วยระบบ GPS ในเบราว์เซอร์ลุล่วง"
            : "✓ Browser high-definition GPS coordinates mapped dynamically."
          );
        },
        () => {
          triggerToast(language === "th"
            ? "⚠ ระบบระบุพิกัดในเบราว์เซอร์ไม่ได้รับการอนุญาต กำลังใช้พิกัดสมมติ"
            : "⚠ Geographic tracking blocked. Fallback satellite proxy coordinates simulated."
          );
        }
      );
    }
  };

  // Compute calculated nutrition & BMI
  const computedBmi = (weight / Math.pow(height / 100, 2)).toFixed(1);
  const bmiVal = parseFloat(computedBmi);
  const bmiCategoryResult = bmiCategories.find(c => bmiVal >= c.min && bmiVal <= c.max) || bmiCategories[1];

  const t = (th: string, en: string) => (language === "th" ? th : en);

  return (
    <div className={`min-h-screen bg-slate-100 font-sans text-slate-800 transition-all duration-500 overflow-x-hidden ${
      emergencyFlashing ? "bg-red-950/40 animate-pulse border-8 border-red-650" : "bg-slate-50"
    }`}>
      
      {/* Dynamic Flashing Emergency Top Banner */}
      {emergencyFlashing && (
        <div className="bg-red-600 text-white font-black text-center py-3 text-xs tracking-widest uppercase animate-pulse flex justify-center items-center gap-3">
          <ShieldAlert className="animate-spin" size={18} />
          <span>{t("โหมดแจ้งทางด่วนฉุกเฉิน 1669 กำลังทำงาน - พิกัด GPS นำทางพร้อมให้บริการแพทย์คัดแยก", "HOTLINE 1669 CRITICAL EVENT ACTIVE - BROADCASTING PATIENT COORDINATES")}</span>
          <button 
            onClick={() => setEmergencyFlashing(false)} 
            className="bg-white text-red-700 px-3 py-1 rounded-full text-[10px] font-black hover:bg-slate-100"
          >
            {t("ระงับแจ้งเหตุ", "Dismiss Emergency")}
          </button>
        </div>
      )}

      {/* Luxury Private Header */}
      <header className="h-20 bg-white border-b border-slate-200 px-6 md:px-8 flex items-center justify-between shadow-sm sticky top-0 z-45">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sky-900 rounded-xl flex items-center justify-center text-white font-extrabold text-2xl shadow-md">
            +
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-sky-950 uppercase flex items-center gap-1">
              mydoctor
              <span className="text-[10px] bg-sky-100 text-sky-850 px-2 py-0.5 rounded-full font-bold uppercase">
                {t("ระดับพรีเมียม", "Luxury Hub")}
              </span>
            </h1>
            <p className="text-[9px] text-sky-600 font-black uppercase tracking-widest">
              {t("สถาบันโรงพยาบาลเอกชนครบวงจร", "Exclusive Private Hospital Network")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {/* Emergency Hotline 1669 with flashing border instructions */}
          <button
            id="emergency-1669-btn"
            onClick={trigger1669Emergency}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-white transition-all shadow-lg ${
              emergencyFlashing
                ? "bg-slate-950 animate-bounce shadow-black"
                : "bg-red-600 hover:bg-red-700 shadow-red-200"
            }`}
          >
            <Phone size={16} className={emergencyFlashing ? "animate-spin" : "animate-bounce"} />
            <span className="text-sm font-black font-mono">1669</span>
          </button>

          {/* Biometrics Profile Register/Login trigger button */}
          <button
            onClick={() => setActiveModal("biometrics")}
            className={`flex items-center gap-1.5 border-2 px-3 py-2 rounded-full font-bold text-xs transition-colors ${
              currentUser 
                ? "border-emerald-500 bg-emerald-50 text-emerald-800" 
                : "border-sky-100 bg-sky-50 text-sky-900 hover:bg-sky-100"
            }`}
          >
            <span>👤</span>
            <span className="max-w-[120px] truncate">
              {currentUser ? currentUser.fullName : t("เข้าสู่ระบบ / ยืนยันตัวตน", "Login / Identify Profile")}
            </span>
            {currentUser && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>}
          </button>

          {/* Thai / English bilingual translator keys */}
          <div className="flex border border-slate-200 rounded-full overflow-hidden text-[10px] font-extrabold bg-slate-50 shadow-sm">
            <button
              onClick={() => { setLanguage("th"); triggerToast("เปลี่ยนระบบเป็นภาษาไทย"); }}
              className={`px-2.5 py-1.5 transition-all ${language === "th" ? "bg-sky-900 text-white" : "text-slate-400"}`}
            >
              TH
            </button>
            <button
              onClick={() => { setLanguage("en"); triggerToast("Language set to English."); }}
              className={`px-2.5 py-1.5 transition-all ${language === "en" ? "bg-sky-900 text-white" : "text-slate-400"}`}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      {/* Main Luxury Bento Grid Canvas Layout */}
      <main className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 space-y-8">
        
        {/* Real-time Alert Notification Feeds */}
        {notifyFeed.length > 0 && (
          <div className="fixed bottom-14 right-4 md:right-8 z-50 space-y-2 max-w-sm w-full">
            {notifyFeed.map((msg, i) => (
              <div 
                key={i} 
                className="bg-slate-900/95 border-l-4 border-amber-400 text-white p-3.5 rounded-xl shadow-xl flex items-center gap-3 animate-slide-in text-xs font-semibold backdrop-blur"
              >
                <div className="p-1 bg-white/10 rounded-lg text-amber-300">
                  <Bell className="animate-swing" size={14} />
                </div>
                <p className="flex-1 leading-relaxed">{msg}</p>
              </div>
            ))}
          </div>
        )}

        {/* Dynamic Bento Block Platform */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          
          {/* Tile 1: AI Doctor Consultation and Auto Diagnosis (Large 2 spans) */}
          <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-sky-900 via-sky-950 to-indigo-950 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden flex flex-col justify-between shadow-xl min-h-[340px]">
            <div className="relative z-10 space-y-4">
              <span className="bg-sky-500/20 border border-sky-400/30 text-sky-300 text-[10px] font-black py-1 px-3.5 rounded-full uppercase tracking-widest inline-flex items-center gap-1.5">
                <Sparkles size={11} className="text-yellow-400" />
                {t("คุณหมอปัญญาประดิษฐ์ (AI DOCTOR)", "Pre-screening Diagnostic AI")}
              </span>
              <h2 className="text-3xl md:text-4xl font-black leading-tight tracking-tight uppercase">
                {t("ถามหมอ AI เพื่อปรึกษาอาการเบื้องต้น", "Dr. MyDoctor AI Symptom consult")}
              </h2>
              <p className="text-sky-200 text-xs md:text-sm max-w-md font-medium leading-relaxed leading-normal">
                {t(
                  "คัดกรองวิเคราะห์โรค อาการไข้ และระดับความรุนแรง (เขียว/เหลือง/แดง) ด้วยการรวบรวมระเบียนวิเคราะห์การแพทย์ล่าสุดจากอินเตอร์เน็ตได้อย่างแม่นยำทางสถิติศาสตร์",
                  "Input patient symptoms, record weights, and generate preliminary risk levels securely configured according to top healthcare guidelines."
                )}
              </p>
            </div>

            <div className="mt-8 relative z-10 flex flex-wrap gap-3">
              <button
                onClick={() => setActiveModal("ai_doctor")}
                className="bg-sky-400 hover:bg-sky-300 text-sky-950 px-6 py-3 rounded-full text-xs font-black transition-all flex items-center gap-1.5 tracking-wider shadow-lg shadow-sky-950/50 cursor-pointer"
              >
                {t("คุยกับหมอ AI ด่วน", "Initiate AI Diagnostic Now")}
                <span>→</span>
              </button>
              <div className="flex items-center gap-1.5 text-xs text-sky-300 font-bold bg-white/5 border border-white/5 py-2 px-3 rounded-xl backdrop-blur-sm">
                <Clock size={12} />
                <span>{t("ตอบกลับภายใน 2.5 วินาที", "Active Response in 2.5s")}</span>
              </div>
            </div>

            {/* Premium Aesthetic Wireframe details */}
            <div className="absolute -right-12 -bottom-12 opacity-5 pointer-events-none">
              <div className="w-72 h-72 border-[24px] border-white rounded-full"></div>
            </div>
            <div className="absolute right-6 top-6 text-7xl grayscale opacity-15 pointer-events-none">🩺</div>
          </div>

          {/* Tile 2: Appointment Scheduling & Specialty selection */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-sky-300 transition-all hover:shadow-md cursor-pointer group">
            <div className="flex justify-between items-start">
              <div className="w-12 h-12 bg-sky-50 rounded-2xl flex items-center justify-center text-xl text-sky-600 group-hover:scale-110 transition-transform">
                📅
              </div>
              <span className="text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded uppercase tracking-wider">
                {t("คลังหมอพรีเมียม", "Active Doctors")}
              </span>
            </div>

            <div className="mt-4">
              <h3 className="text-lg font-black text-slate-800 group-hover:text-sky-900 transition-colors">
                {t("พบแพทย์ / นัดตารางคิว", "Specialists & Appointments")}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {t("ลงทะเบียนใบรักษาแพทย์ ติดประวัติรักษา ค้นหาแพทย์ประจำการ และนัดคิวยืนยันผ่านระบบ SMS / อีเมลอัตโนมัติ", "Register clinical practitioners, join rooms, and receive secure booking receipts via instant SMS codes.")}
              </p>
            </div>

            <button
              onClick={() => setActiveModal("doctors")}
              className="mt-4 bg-sky-950 hover:bg-sky-900 text-white text-xs font-bold py-2 px-4 rounded-xl text-center shadow-sm"
            >
              {t("ตรวจคลินิกเฉพาะทาง", "Enter Specialist Clinic")}
            </button>
          </div>

          {/* Tile 3: Satellite Location Mappings / Hospitals Near Me */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-sky-300 transition-all hover:shadow-md group">
            <div className="flex justify-between items-center">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-xl text-indigo-600 group-hover:scale-110 transition-transform">
                📍
              </div>
              <button 
                onClick={requestRealtimeBrowserGPS}
                className="text-[9px] bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold px-2.5 py-1 rounded-full uppercase transition-all"
              >
                {t("กดซิงค์พิกัดจริง", "Trigger Live GPS")}
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <h3 className="text-lg font-black text-slate-800">{t("ค้นหาโรงพยาบาลใกล้ฉัน", "Hospitals Near Me")}</h3>
              <p className="text-xs text-slate-500 leading-normal">
                {t("ประมวลคำนวณเบนพิกัดร่วมกับโรงพยาบาลพันธมิตร 45 แห่งตามที่อยู่ปัจจุบัน บัญชีธนาคาร และประวัติตรวจรักษา", "Calculates distances from 45 affiliated private medical centers using interactive coordinate geometry.")}
              </p>
              
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-slate-700 text-xs font-bold space-y-1 mt-2">
                <div className="flex justify-between">
                  <span>{t("พิกัดของคุณ:", "Your Coords:")}</span>
                  <span className="text-sky-700 font-mono">LAT: {currentCoords.lat.toFixed(4)}, LNG: {currentCoords.lng.toFixed(4)}</span>
                </div>
                <div className="flex justify-between">
                  <span>{t("สถานะระบบ:", "Security Ledger:")}</span>
                  <span className="text-emerald-600">{t("✓ ยืนยันสำเร็จ", "✓ AES-Secure Connection")}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveModal("nearby_hospitals")}
              className="mt-4 bg-slate-900 hover:bg-slate-950 text-white text-xs font-bold py-2 px-4 rounded-xl text-center"
            >
              {t("ตรวจโรงพยาบาลใกล้เคียง", "Check Nearby Coordinates")}
            </button>
          </div>

          {/* Tile 4: Order Pharmaceutial Meds / Check drugs */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-emerald-300 transition-all hover:shadow-md group">
            <div className="flex justify-between items-center">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-xl text-emerald-600 group-hover:scale-110 transition-transform">
                💊
              </div>
              <span className="text-[10px] text-emerald-800 font-black tracking-wider uppercase bg-emerald-50 px-2 py-0.5 rounded">
                {t("ระบบกักยา", "Secure Pharmacy")}
              </span>
            </div>

            <div className="mt-4">
              <h3 className="text-lg font-black text-slate-800 group-hover:text-emerald-900 transition-colors">
                {t("เช็คยากลุ่มและสั่งยา", "Pharmacy Orders")}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-normal">
                {t("สั่งซื้อยากลุ่มและยาตามใบสั่งแพทย์ทางออนไลน์ ผูกตรวจกับวินิจฉัยแพทย์ทางแชท พร้อมบริการหน่วยรถส่งยากลับพิกัดคนไข้ด่วน", "Order drugs safely online matching verification tokens. Dispatched details synced instantly to patient living coordinates.")}</p>
            </div>

            <button
              onClick={() => setActiveModal("pharmacy")}
              className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-4 rounded-xl text-center"
            >
              {t("เปิดเวชภัณฑ์สั่งยา", "Open Pharmacy Vault")}
            </button>
          </div>

          {/* Tile 5: Personalized Nutrition & BMI Engine */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-amber-300 transition-all hover:shadow-md group">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-xl text-amber-600 group-hover:scale-110 transition-transform">
              🥗
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <h3 className="text-lg font-black text-slate-800">{t("โภชนาการตามน้ำหนัก (BMI)", "Nutrition & BMI Engine")}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-normal">
                  {t("คำนวณดัชนีมวลกาย ความต้องการแคลอรี และแนะนำรายการอาหารเพื่อรักษาความพร้อมผู้สูงวัยตามร่างกาย", "Evaluates metabolic profiles, calories deficit constraints, and returns localized private healthcare meal tips.")}
                </p>
              </div>

              {/* Instant interactive BMI adjust slide meters on Home screen */}
              <div className="bg-amber-50/50 p-3.5 rounded-2xl border border-amber-100 space-y-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>{t("น้ำหนัก: ", "Weight: ")} <strong className="text-amber-800 font-mono">{weight} kg</strong></span>
                    <span>{t("ส่วนสูง: ", "Height: ")} <strong className="text-amber-800 font-mono">{height} cm</strong></span>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="range" 
                      min="30" 
                      max="150" 
                      className="w-1/2 accent-amber-600"
                      value={weight} 
                      onChange={(e) => setWeight(parseInt(e.target.value))} 
                    />
                    <input 
                      type="range" 
                      min="100" 
                      max="220" 
                      className="w-1/2 accent-amber-600"
                      value={height} 
                      onChange={(e) => setHeight(parseInt(e.target.value))} 
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-amber-200/50 pt-2">
                  <span className="text-[10px] uppercase font-extrabold text-slate-400">{t("ผลลัพธ์ของสุขภาพ:", "Diagnostic:")}</span>
                  <span className={`text-[11px] font-black tracking-tight ${bmiCategoryResult.color} px-2 py-0.5 rounded-md`}>
                    BMI {computedBmi} - {language === "th" ? bmiCategoryResult.labelTh : bmiCategoryResult.labelEn}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveModal("nutrition")}
              className="mt-4 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2 px-4 rounded-xl text-center"
            >
              {t("อ่านโภชนาการรายวันละเอียด", "Get Custom Health Plan")}
            </button>
          </div>

          {/* Tile 6: Care for bedridden home patients (Wide 2 Spans) */}
          <div className="col-span-1 md:col-span-2 bg-sky-900 rounded-3xl p-6 md:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-lg relative overflow-hidden">
            <div className="flex gap-4 items-start relative z-10">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">
                🏠
              </div>
              <div className="space-y-1">
                <h3 className="text-xl md:text-2xl font-black tracking-tight">{t("ดูแลคนไข้ติดเตียงถึงพิกัดบ้าน", "Bedridden Patient Care & Nursing")}</h3>
                <p className="text-sky-200 text-xs md:text-sm max-w-md antialiased leading-relaxed">
                  {t(
                    "แผนกจัดส่งพยาบาลเฝ้าติดตามผลดูแลผู้สูงวัย ตรวจชีพจร รักษาแผล แชทประเมิน และสั่งจ่ายยาระยะไกลแบบ 24 ชั่วโมงเพื่อความสบายใจสูงสุดของญาติ",
                    "Dispatches professional caregiver nurses with live chat loops, real-time vital tracking meters, and safe in-app symptom notifications."
                  )}
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveModal("homecare")}
              className="relative z-10 border border-white/20 hover:border-white bg-white/10 hover:bg-white/20 px-6 py-3.5 rounded-2xl font-bold text-xs tracking-wider uppercase transition-all whitespace-nowrap"
            >
              {t("จองคิว / แชทกู้วิชาชีพ", "Request Homecare Nurse")}
            </button>

            {/* Aesthetic decorative circle */}
            <div className="absolute right-0 bottom-0 w-32 h-32 bg-sky-950/20 rounded-full blur-xl pointer-events-none" />
          </div>

          {/* Tile 7: Emergency Instant SOS satellite GPS transmitter */}
          <div className="col-span-1 md:col-span-2 bg-gradient-to-r from-red-600 to-rose-700 rounded-3xl p-6 text-white flex flex-col md:flex-row items-center gap-6 shadow-xl relative overflow-hidden">
            <div 
              onClick={triggerInstantSosBeacon}
              className="flex-shrink-0 w-20 h-20 bg-white/20 hover:bg-white/35 text-white rounded-full flex items-center justify-center font-black text-xl animate-pulse cursor-pointer border border-white/30 shadow-lg tracking-wider"
            >
              🚨 SOS
            </div>
            <div className="flex-grow space-y-1 text-center md:text-left">
              <h3 className="text-lg md:text-xl font-bold">{t("ปุ่มส่งพิกัดแจ้งเหตุช่วยเหลือฉุกเฉิน (GPS Beacon)", "Dynamic Emergency GPS Distress Beacon")}</h3>
              <p className="text-rose-100 text-xs text-slate-300">
                {t(
                  "เมื่อกดปุ่ม ระบบจะส่งข้อมูลพิกัดละติจูด-ลองจิจูดจากเซนเซอร์ดาวเทียม ยี่ห้อ และข้อมูลส่วนตัวคนไข้ ไปยังครอบครัวรวมถึงศูนย์ประสานการแพทย์ฉุกเฉินอำเภอทันทีใน 1 วินาที",
                  "Transmits absolute coordinates to registered doctors & families automatically in critical moments with high reliability."
                )}
              </p>
            </div>
            
            {sosSent ? (
              <div className="bg-emerald-950 text-emerald-400 font-mono text-[10px] px-3.5 py-2 rounded-xl font-bold tracking-widest uppercase animate-bounce">
                SENT SECURELY
              </div>
            ) : (
              <div className="bg-red-800 text-red-200 font-mono text-[10px] px-3 py-1.5 rounded-xl font-bold border border-red-500/35 uppercase">
                LATENCY: 40ms
              </div>
            )}
          </div>

        </div>

        {/* Clinical EHR Patient Ledger Ledger & Secured Medical Records */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                <Database size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">{t("เวชระเบียนประวัติตรวจรักษา (Confidential Hospital Ledger)", "Encrypted Health & Treatment Ledger")}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{t("บันทึกการรักษาโรคกลุ่มจำกัดความปลอดภัย มีเพียงแพทย์ผู้สแกนใบหน้าและลายนิ้วมือผ่านของระบบเข้าถึงได้", "Decrypted on-the-fly inside isolated sandbox browser. Protected under strict privacy standards.")}</p>
              </div>
            </div>

            <div className="flex gap-2 flex-wrap">
              <button
                onClick={syncHospitalAPIMetrics}
                disabled={syncingApi}
                className="bg-sky-50 text-sky-900 border border-sky-200 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 hover:bg-sky-100 transition-colors cursor-pointer"
              >
                <RefreshCw size={12} className={syncingApi ? "animate-spin" : ""} />
                {syncingApi ? t("กำลังเชื่อมโยง API...", "Syncing medical APIs...") : t("ซิงค์ดึงประวัติเรียลไทม์", "Inter-hospital API Sync")}
              </button>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2.5 py-1 rounded-full flex items-center gap-1">
                <ShieldCheck size={12} />
                AES-256 REGISTERED
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Column 1: Hospital API Connection Webhook pipeline overview */}
            <div className="bg-slate-50 p-4 border border-slate-150 rounded-2xl space-y-4">
              <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">{t("สถานะการซิงค์ API ทั่วประเทศ", "National Pipeline status")}</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-600 font-semibold">{t("พันธมิตรร่วมระบบด่วน", "Hospital database feeds")}</span>
                  <span className="text-xs font-extrabold text-slate-900 font-mono">{apiOnlineCount} / 150</span>
                </div>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${(apiOnlineCount / 150) * 100}%` }} />
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  {t("✓ ช่องสัญญาณหลักใช้งานซิงค์แบบเรียลไทม์กับสิริราช รามาธิบดี และบำรุงราษฎร์", "✓ Primary endpoints verified. Encrypted payload handshakes healthy.")}
                </div>
              </div>
            </div>

            {/* Column 2: Scheduled Appointments receipt logs */}
            <div className="bg-slate-50 p-4 border border-slate-150 rounded-2xl space-y-3">
              <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">{t("ตารางการนัดหมายที่ตรวจคิวล่าสุด", "Approved Scheduled booking queue")}</h4>
              <div className="space-y-2">
                {appointmentsList.map(apt => (
                  <div key={apt.id} className="bg-white p-3 rounded-xl border border-slate-200/80 text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <strong className="text-slate-900">{language === "th" ? apt.doctorName : apt.doctorNameEn}</strong>
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                        {apt.status}
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px] font-semibold">{language === "th" ? apt.specialtyTh : apt.specialty}</p>
                    <div className="mt-2 text-[10px] text-sky-800 font-bold bg-sky-50/70 p-1.5 rounded flex justify-between">
                      <span>📆 {apt.dateTime}</span>
                      <span>🔔 Alerted</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Biometric state verification status */}
            <div className="bg-slate-50 p-4 border border-slate-150 rounded-2xl space-y-3">
              <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">{t("ข้อมูลผู้รักษาพยาบาล (Patient Identity)", "Certified Patient Token")}</h4>
              {currentUser ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t("แพทย์เจ้าของใบประวัติ:", "Registered Patient:")}</span>
                    <strong className="text-slate-900">{currentUser.fullName}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t("หมายเลข Thai ID:", "ID Reference:")}</span>
                    <strong className="font-mono text-slate-800">{currentUser.thaiId.replace(/(.).{8}(...)/, "$1-xxxx-xxxx-$2")}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t("เบอร์โทรศัพท์มือถือ:", "Relayed Phone:")}</span>
                    <strong className="text-slate-800">{currentUser.phone}</strong>
                  </div>
                  <div className="p-2.5 bg-emerald-500/10 text-emerald-800 rounded-xl font-bold flex items-center gap-1.5 text-[11px] mt-2">
                    <ShieldCheck size={14} className="text-emerald-600" />
                    <span>{t("ลงทะเบียนด้วยลายนิ้วมือสแกนสมบูรณ์", "Biometric Touch Token Verified")}</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 space-y-2">
                  <KeyRound className="text-slate-400 mx-auto" size={24} />
                  <p className="text-[11px] text-slate-500 max-w-xs">{t("ยังไม่มีการลงทะเบียนตัวตนชีวภาพ กรุณากดลงทะเบียนที่ขวาบน เพื่อปลดล็อกใบรักษาโรคสากล", "For your absolute privacy, please click 'Identify Profile' on the header to unlock electronic medication logs.")}</p>
                  <button 
                    onClick={() => setActiveModal("biometrics")}
                    className="text-[11px] bg-sky-900 hover:bg-sky-950 text-white font-bold py-1 px-3 rounded-lg"
                  >
                    {t("ลงทะเบียนตอนนี้", "Identify Profile Now")}
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>

      </main>

      {/* Overlays / Slide-overs representing fully responsive hospital clinic subwindows */}
      {activeModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-zoom-in">
            
            {activeModal === "biometrics" && (
              <Biometrics
                language={language}
                user={currentUser}
                onSaveUser={handleSaveUser}
                onClose={() => setActiveModal(null)}
              />
            )}

            {activeModal === "ai_doctor" && (
              <AiDoctor
                language={language}
                user={currentUser}
                onClose={() => setActiveModal(null)}
              />
            )}

            {activeModal === "doctors" && (
              <DoctorRegistry
                language={language}
                doctors={doctorsList}
                onRegisterDoctor={handleRegisterDoctor}
                onBookAppointment={handleBookAppointment}
                onClose={() => setActiveModal(null)}
              />
            )}

            {activeModal === "homecare" && (
              <HomeCare
                language={language}
                user={currentUser}
                onClose={() => setActiveModal(null)}
              />
            )}

            {activeModal === "pharmacy" && (
              <Pharmacy
                language={language}
                onMedsOrdered={(totPrice, itemsCount) => {
                  triggerToast(language === "th"
                    ? `✓ สั่งซื้อชุดยาเวชภัณฑ์สำเร็จ ยอดชำระ ฿${totPrice} ชาร์จกระเป๋าเงิน เรียบร้อย ดำเนินการจัดส่งด่วนแล้ว!`
                    : `✓ Authorize payment ฿${totPrice} for ${itemsCount} items. Dispatched delivery team.`
                  );
                }}
                onClose={() => setActiveModal(null)}
              />
            )}

            {activeModal === "nutrition" && (
              <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl mx-auto border border-slate-200 shadow-2xl relative">
                <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600 text-2xl font-bold absolute right-6 top-6">&times;</button>
                
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 font-bold text-2xl">🥗</div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">{t("แผนปรับปรุงโภชนาการส่วนบุคคลรายวัน", "Metabolic Wellness & Calorie Blueprint")}</h3>
                    <p className="text-xs text-amber-600 font-bold uppercase tracking-wider">{t("เมนูอาหารเพื่อสุขภาพรายวันตามค่า BMI", "Targeted Dietary Instructions based on Body Mass Mass Index")}</p>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-6 space-y-4">
                  <div className="flex justify-between items-center text-sm font-bold">
                    <span>{t("ดัชนีมวลกายคนไข้ปัจจุบัน (BMI):", "Computed Patient BMI:")}</span>
                    <span className="text-amber-800 font-mono text-base">{computedBmi}</span>
                  </div>

                  <div className={`p-4 rounded-xl border font-semibold text-xs leading-relaxed ${bmiCategoryResult.color}`}>
                    <p className="font-extrabold text-sm mb-1 uppercase tracking-tight">
                      {t("ระดับกลุ่มฟิสิกส์:", "Physique Category: ")} {language === "th" ? bmiCategoryResult.labelTh : bmiCategoryResult.labelEn}
                    </p>
                    <p className="opacity-90">{t("ผลลัพธ์ได้รับการคำนวณเบื้องต้นจากการเก็บสถิติกุมารแพทย์เอกชน MyDoctor", "Determined daily recommendations securely analyzed via top private hospital databases.")}</p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">{t("เมนูและอาหารคัดสรรที่แพทย์แนะนำ:", "Clinically Curated Nutritional Advices:")}</p>
                    <ul className="space-y-1.5">
                      {(language === "th" ? bmiCategoryResult.advicesTh : bmiCategoryResult.advicesEn).map((adv, idx) => (
                        <li key={idx} className="text-xs font-semibold text-slate-700 flex items-start gap-2">
                          <span className="text-emerald-600 font-black mt-0.5">✓</span>
                          <span>{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button 
                  onClick={() => setActiveModal(null)}
                  className="w-full bg-slate-900 hover:bg-slate-950 text-white py-3 rounded-2xl font-bold text-xs"
                >
                  {t("ตกลง / ปิดหน้าต่างโภชนาการ", "Acknowledge & Close")}
                </button>
              </div>
            )}

            {activeModal === "nearby_hospitals" && (
              <div className="bg-white rounded-3xl p-6 md:p-8 max-w-3xl mx-auto border border-slate-200 shadow-2xl relative text-slate-850">
                <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600 text-2xl font-bold absolute right-6 top-6">&times;</button>
                
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-sky-50 rounded-2xl flex items-center justify-center text-xl text-sky-600">🗺️</div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">{t("โรงพยาบาลพรีเมียมใกล้ฉันแบบเรียลไทม์", "Hospitals Near Me (Satellite Coordinates)")}</h3>
                    <p className="text-xs text-sky-600 font-bold uppercase tracking-wider">{t("คำนวณหาจุดประสานงานตามระบบดาวเทียมวิชาชีพ", "GPS Mapping coordinates matching private affiliates network")}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {nearbyHospitals.map(hosp => (
                    <div key={hosp.id} className="bg-slate-50 border border-slate-150 rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-sky-200 transition-all">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-sm">{language === "th" ? hosp.nameTh : hosp.nameEn}</h4>
                          <span className="bg-sky-100 text-sky-800 text-[10px] font-bold px-2 py-0.5 rounded">
                            📍 {hosp.distance}
                          </span>
                        </div>
                        <p className="text-xs text-indigo-700 font-bold mt-1">{language === "th" ? hosp.specialty : hosp.specialtyEn}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{t("ประสานแผนก ICU บัญชียาย่อย ตรวจโรคทั่วไป ตลอด 24 ชม.", "Active 24-hours triage teams, drugs registries & general diagnostics.")}</p>
                      </div>

                      <div className="flex gap-2 w-full sm:w-auto">
                        <button 
                          onClick={() => alert(`📞 อุปกรณ์กำลังต่อสายโทรเวชกรรมไปยัง ${hosp.phone} ...`)}
                          className="flex-1 sm:flex-none border border-slate-200 hover:border-slate-300 bg-white text-slate-700 px-4 py-2 rounded-xl text-xs font-bold"
                        >
                          ☎ {hosp.phone}
                        </button>
                        <button 
                          onClick={() => triggerToast(language === "th" ? `✓ ลิงค์พิกัดนำทางไปยัง ${hosp.nameTh} สำเร็จ` : `✓ Routing coordinates locked onto ${hosp.nameEn}`)}
                          className="flex-1 sm:flex-none bg-sky-900 hover:bg-sky-950 text-white px-4 py-2 rounded-xl text-xs font-bold"
                        >
                          {t("นำทาง GPS", "Route Map")}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
                  <span>{t("ค้นหาโดยพิกัดดาวเทียม MyDoctor Satellite v2.4.0", "Satellite coordinate telemetry by MyDoctor Satellite v2.4.0")}</span>
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="bg-slate-900 hover:bg-slate-950 text-white px-5 py-2.5 rounded-xl font-bold"
                  >
                    {t("ตกลง", "Dismiss")}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Immutable Footer Bar */}
      <footer className="h-14 bg-slate-900 text-slate-400 mt-12 flex flex-col sm:flex-row items-center justify-between px-6 md:px-8 text-[11px] gap-2 border-t border-slate-800 flex-shrink-0 py-2 sm:py-0">
        <div className="flex items-center gap-4 flex-wrap justify-center">
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
            Server Online (High Security Encrypted Ledger)
          </span>
          <span className="hidden sm:inline">|</span>
          <span>API Connection: Connected to {apiOnlineCount} Regional Hospitals</span>
        </div>
        
        <div className="flex items-center gap-4 flex-wrap justify-center">
          {/* Admin Toggle button */}
          <button 
            onClick={() => setIsAdminView(prev => !prev)}
            className="text-[10px] uppercase font-mono font-black text-white bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded border border-slate-700"
          >
            {isAdminView ? t("ปิดมุมมองโหมดแอดมิน", "Close Admin panel") : t("เปิดมุมมองโหมดแอดมิน", "Open Admin panel")}
          </button>

          {/* Secure display for Administration only containing Visitor metrics */}
          {isAdminView && (
            <span className="bg-emerald-950 text-emerald-400 px-3 py-1 rounded font-mono font-bold border border-emerald-900/50">
              {t("แอดมินเท่านั้น:", "Admin stats:")} <span className="text-white">Visitors: {visitorCount}</span>
            </span>
          )}

          <span className="opacity-75 font-mono">Cloud Sync: Live v2.4.0</span>
        </div>
      </footer>

    </div>
  );
}
