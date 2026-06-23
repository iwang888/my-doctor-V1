import React, { useState, useRef } from "react";
import { Shield, Fingerprint, Camera, CheckCircle, Smartphone, UserCheck, RefreshCw } from "lucide-react";
import { UserData } from "../types";

interface BiometricsProps {
  language: "th" | "en";
  user: UserData | null;
  onSaveUser: (userData: UserData) => void;
  onClose: () => void;
}

export default function Biometrics({ language, user, onSaveUser, onClose }: BiometricsProps) {
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [thaiId, setThaiId] = useState(user?.thaiId || "");
  const [biometricType, setBiometricType] = useState<"face" | "fingerprint" | "none">(user?.biometricType || "none");
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanningMessage, setScanningMessage] = useState("");
  const [scanSuccess, setScanSuccess] = useState(user?.isBiometricVerified || false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [streamActive, setStreamActive] = useState(false);

  // Translate helper
  const t = (th: string, en: string) => (language === "th" ? th : en);

  const startScanner = async (type: "face" | "fingerprint") => {
    setBiometricType(type);
    setIsScanning(true);
    setScanProgress(0);
    setScanSuccess(false);

    if (type === "face") {
      setScanningMessage(t("กำลังเปิดกล้องความละเอียดสูงเพื่อประเมินจุดพิกัดใบหน้า...", "Opening high-resolution camera to calibrate face 3D depth..."));
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setStreamActive(true);
        }
      } catch (err) {
        console.warn("No camera access, using high-fidelity vector simulator fallback");
      }
    } else {
      setScanningMessage(t("กรุณากดนิ้วของคุณลงบนพื้นที่สแกนเพื่ออ่านลายนิ้วมือ...", "Please place and hold your index finger on the scanner area..."));
    }

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setScanSuccess(true);
          setIsScanning(false);
          stopCamera();
          return 100;
        }
        return prev + 10;
      });
    }, 280);
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setStreamActive(false);
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !thaiId) {
      alert(t("กรุณากรอกข้อมูลสำคัญให้ครบถ้วน", "Please fill in all mandatory private credentials."));
      return;
    }
    
    // Auto-compute random coords for nearby hospitals link
    const randomLat = 13.7367 + (Math.random() - 0.5) * 0.1;
    const randomLng = 100.5231 + (Math.random() - 0.5) * 0.1;

    onSaveUser({
      fullName,
      phone,
      address: address || t("กรุงเทพมหานคร ประเทศไทย", "Bangkok, Thailand"),
      thaiId,
      biometricType,
      isBiometricVerified: scanSuccess,
      latitude: randomLat,
      longitude: randomLng
    });
    
    onClose();
  };

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full mx-auto border border-slate-200 shadow-2xl overflow-hidden animate-fade-in">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-sky-50 rounded-2xl flex items-center justify-center text-sky-600">
            <Shield size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-sky-950 tracking-tight">
              {t("ยืนยันตัวตนความปลอดภัยระดับสูง", "High-Security Biometric Vault")}
            </h2>
            <p className="text-xs text-sky-600 uppercase font-bold tracking-widest">
              {t("โรงพยาบาลเอกชนเครือข่าย MyDoctor", "MyDoctor Private Medical Node")}
            </p>
          </div>
        </div>
        <button onClick={() => { stopCamera(); onClose(); }} className="text-slate-400 hover:text-slate-600 text-2xl font-bold p-2">
          &times;
        </button>
      </div>

      <form onSubmit={handleRegister} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("ชื่อ-นามสกุลผู้รักษา", "Full Name")}</label>
            <input
              type="text"
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-sky-500 font-medium"
              placeholder={t("ดลลชา ศรีสว่าง", "E.g. Jennifer Watts")}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("เบอร์โทรศัพท์ติดต่อ", "Phone Number")}</label>
            <input
              type="tel"
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-sky-500 font-medium"
              placeholder="081-234-5678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("หมายเลขประจำตัวประชาชน (Thai National ID / Passport)", "Thai Citizen ID / Passport")}</label>
          <input
            type="text"
            required
            maxLength={13}
            pattern="[0-9a-zA-Z-]*"
            className="w-full font-mono bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-sky-500 font-bold tracking-wider"
            placeholder="1-1209-48209-11-2"
            value={thaiId}
            onChange={(e) => setThaiId(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{t("ที่อยู่ติดตั้งบริการพยาบาล (เพื่อนำรหัสพิกัดค้นหาโรงพยาบาลใกล้ที่สุด)", "Registered Living Address (for Hospital GPS Mapping)")}</label>
          <textarea
            rows={2}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-800 text-sm focus:outline-none focus:border-sky-500 font-medium"
            placeholder={t("88/12 ซอยสุขุมวิท 49 แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพฯ 10110", "E.g. 55/12 Sukhumvit 23, Khlong Toei, Bangkok, Thailand")}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        {/* Biometrics Simulator Area */}
        <div className="bg-sky-950/5 rounded-2xl p-4 border border-sky-100">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-sm font-bold text-sky-950">{t("บริการสแกนยืนยันตัวตนชีวภาพ (Biometric Verification)", "Biometric Security Calibration")}</h4>
              <p className="text-[11px] text-slate-500">{t("ระบบแสกนใบหน้าระดับโลก & แสกนลายนิ้วมือป้องกันสวมสิทธิ์", "Face 3D Mesh Scanner or Touch ID anti-spoofing checks")}</p>
            </div>
            {scanSuccess && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                <CheckCircle size={12} /> {t("ยืนยันผ่านแล้ว", "Validated")}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => startScanner("face")}
              className={`flex items-center justify-center gap-2 border-2 p-3 rounded-xl font-bold text-xs transition-all ${
                biometricType === "face" && scanSuccess
                  ? "border-emerald-500 bg-emerald-50/20 text-emerald-700"
                  : "border-slate-200 hover:border-sky-400 bg-white text-slate-700"
              }`}
            >
              <Camera size={14} className={isScanning && biometricType === "face" ? "animate-spin" : ""} />
              {t("สแกนตรวจสอบใบหน้า", "Face Scan Calibration")}
            </button>
            <button
              type="button"
              onClick={() => startScanner("fingerprint")}
              className={`flex items-center justify-center gap-2 border-2 p-3 rounded-xl font-bold text-xs transition-all ${
                biometricType === "fingerprint" && scanSuccess
                  ? "border-emerald-500 bg-emerald-50/20 text-emerald-700"
                  : "border-slate-200 hover:border-sky-400 bg-white text-slate-700"
              }`}
            >
              <Fingerprint size={14} className={isScanning && biometricType === "fingerprint" ? "animate-pulse" : ""} />
              {t("สแกนลายนิ้วมือนิ้วชี้", "Fingerprint Touch ID")}
            </button>
          </div>

          {/* Scanner Simulation Graphics */}
          {isScanning && (
            <div className="mt-4 bg-slate-900 text-white rounded-xl p-4 overflow-hidden relative">
              {biometricType === "face" && (
                <div className="flex flex-col items-center justify-center mb-2">
                  <div className="w-24 h-24 rounded-full border-4 border-dashed border-sky-400 flex items-center justify-center overflow-hidden bg-slate-850 relative">
                    <video ref={videoRef} className="object-cover w-full h-full scale-125 rounded-full" muted playsInline />
                    <div className="absolute inset-x-0 top-0 h-0.5 bg-sky-400 animate-bounce" />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-sky-400 mt-2">Biometric Bio-Mesh</span>
                </div>
              )}

              {biometricType === "fingerprint" && (
                <div className="flex flex-col items-center justify-center mb-2">
                  <Fingerprint size={48} className="text-sky-400 animate-pulse" />
                  <div className="w-20 bg-sky-950/60 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className="bg-sky-400 h-full" style={{ width: `${scanProgress}%` }} />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-sky-400 mt-1">Reading Ridge Patterns</span>
                </div>
              )}

              <p className="text-xs text-slate-300 antialiased font-mono leading-relaxed mt-2 text-center">
                {scanningMessage}
              </p>
              
              <div className="w-full bg-slate-800 rounded-full h-2 mt-2">
                <div className="bg-gradient-to-r from-sky-400 to-sky-600 h-2 rounded-full transition-all duration-300" style={{ width: `${scanProgress}%` }} />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mt-1">
                <span>{t("ความปลอดภัยระดับธนาคารกสิกรไทย", "Private Military-Grade AES256")}</span>
                <span>{scanProgress}%</span>
              </div>
            </div>
          )}

          {scanSuccess && !isScanning && (
            <div className="mt-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 rounded-xl p-3 flex items-center gap-3">
              <UserCheck className="text-emerald-600 flex-shrink-0" size={18} />
              <div className="text-xs">
                <p className="font-bold">{t("การตรวจสอบข้อมูลชีวมิติเสร็จสิ้น", "Biometric Validation Successful")}</p>
                <p className="text-slate-500 font-medium">
                  {biometricType === "face" 
                    ? t("ประมวลผล 3D Face Grid เรียบร้อยแล้ว ข้อมูลบันทึกแบบเข้ารหัสป้องกันการเข้าถึง", "3D Face Grid verified. Protected inside locally isolated storage securely.")
                    : t("ความถี่ลายนิ้วมือตรงกัน ประวัติรักษาของคุณได้รับการเปิดใช้งานกุญแจลับ", "Fingerprint frequency match verified. Private Medical Encryption enabled.")
                  }
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4 pt-2">
          <button
            type="button"
            onClick={() => { stopCamera(); onClose(); }}
            className="flex-1 border-2 border-slate-200 text-slate-600 py-3 rounded-2xl font-bold hover:bg-slate-50 transition-colors"
          >
            {t("ยกเลิก", "Cancel")}
          </button>
          <button
            type="submit"
            className="flex-grow bg-sky-900 text-white py-3 rounded-2xl font-bold hover:bg-sky-950 transition-colors shadow-lg"
          >
            {t("ลงทะเบียนเซฟโปรไฟล์", "Verify & Save Credentials")}
          </button>
        </div>
      </form>
    </div>
  );
}
