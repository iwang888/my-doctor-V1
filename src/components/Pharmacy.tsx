import React, { useState } from "react";
import { ShoppingCart, Search, Check, AlertTriangle, ShieldCheck, DollarSign, Trash2, Pill, ClipboardCheck } from "lucide-react";
import { Medication } from "../types";
import { initialMedications } from "../data";

interface PharmacyProps {
  language: "th" | "en";
  onMedsOrdered: (totalPrice: number, itemsCount: number) => void;
  onClose: () => void;
}

export default function Pharmacy({ language, onMedsOrdered, onClose }: PharmacyProps) {
  const [meds, setMeds] = useState<Medication[]>(initialMedications);
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [prescriptionToken, setPrescriptionToken] = useState("");
  const [isPrescriptionVerified, setIsPrescriptionVerified] = useState(false);
  const [feedback, setFeedback] = useState("");

  const t = (th: string, en: string) => (language === "th" ? th : en);

  const filteredMeds = meds.filter(m => 
    m.nameTh.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.categoryTh.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.categoryEn.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addToCart = (id: string) => {
    setCart(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => {
      const copy = { ...prev };
      const current = copy[id] || 0;
      const next = current + delta;
      if (next <= 0) {
        delete copy[id];
      } else {
        copy[id] = next;
      }
      return copy;
    });
  };

  const getCartTotal = (): number => {
    return Object.entries(cart).reduce((total: number, [id, qty]: [string, number]) => {
      const item = meds.find(m => m.id === id);
      return total + (item ? item.price * qty : 0);
    }, 0);
  };

  const getCartItemsCount = (): number => {
    return (Object.values(cart) as number[]).reduce((a: number, b: number) => a + b, 0);
  };

  const verifyPrescription = () => {
    if (prescriptionToken.trim().length >= 4) {
      setIsPrescriptionVerified(true);
      setFeedback(t("✓ ยืนยันรหัสใบสั่งแพทย์เรียบร้อย! ปลดล็อกส่วนลดค่ายาโรงพยาบาลพิเศษ 10%", "✓ Hospital Prescription Token Verified! 10% Member discount applied."));
      setTimeout(() => setFeedback(""), 3000);
    } else {
      alert(t("กรุณากรอกรหัสตรวจแพทย์ให้ถูกต้อง (เช่น MD-4980)", "Please enter a valid clinical token (e.g., MD-4980)."));
    }
  };

  const handleCheckout = () => {
    const total = getCartTotal();
    const finalized = isPrescriptionVerified ? total * 0.9 : total;
    onMedsOrdered(Math.round(finalized), getCartItemsCount());
    setCart({});
    setIsPrescriptionVerified(false);
    setPrescriptionToken("");
    setFeedback(t("✓ ชำระค่าบริการผ่านบัญชีโรงพยาบาลเรียบร้อย ยาจะถึงพิกัดที่ลงทะเบียนภายใน 45 นาที", "✓ Payment debited. Pharmacy dispatch team will arrive in 45 minutes."));
    setTimeout(() => {
      setFeedback("");
      onClose();
    }, 3000);
  };

  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-2xl max-w-5xl w-full mx-auto flex flex-col md:flex-row h-[600px] animate-fade-in text-slate-800">
      
      {/* Left Column: Medicine Catalog */}
      <div className="flex-1 p-6 overflow-y-auto flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Pill className="text-emerald-600 animate-pulse" />
              {t("เช็คยากลุ่มรักษาโรคและสั่งยาเวชภัณฑ์", "Search & Order Pharmaceutical Drugs")}
            </h2>
            <p className="text-xs text-slate-500">{t("บริการจัดส่งด่วนตามสัดส่วนการปรึกษาแพทย์เฉพาะทาง", "Premium home care delivery directly synchronized with prescription logs")}</p>
          </div>
        </div>

        {/* Search Input bar */}
        <div className="relative">
          <Search className="absolute left-3 top-3.5 text-slate-400" size={16} />
          <input
            type="text"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-emerald-500 text-slate-800"
            placeholder={t("ค้นหายา เช่น พาราเซตามอล แก้อาเจียน วิตามิน...", "Search pharmacies by chemical keywords or symptoms match...")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Medications Catalog list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredMeds.map((med) => (
            <div key={med.id} className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col justify-between hover:border-emerald-200 transition-all">
              <div>
                <div className="flex justify-between items-start gap-2">
                  <span className="bg-emerald-100 text-emerald-800 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md">
                    {language === "th" ? med.categoryTh : med.categoryEn}
                  </span>
                  <span className="text-sm font-bold text-emerald-700 font-mono">฿{med.price}</span>
                </div>
                
                <h4 className="font-bold text-slate-900 text-sm mt-2">{language === "th" ? med.nameTh : med.nameEn}</h4>
                <p className="text-[11px] text-slate-500 mt-1 italic">"{language === "th" ? med.descriptionTh : med.descriptionEn}"</p>
                <p className="text-[10px] text-slate-400 mt-2 font-semibold">💊 {language === "th" ? med.dosageTh : med.dosageEn}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/40 flex justify-between items-center bg-slate-100/50 p-2 rounded-xl">
                <span className="text-[10px] text-slate-400 font-mono">{t("คลัง: ", "In Stock: ")} {med.stock} {t("หน่วย", "units")}</span>
                
                <button
                  onClick={() => addToCart(med.id)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                >
                  <ShoppingCart size={11} />
                  {t("หยิบใส่รถเข็น", "Add unit")}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Column: Checkout Counter Sidebar */}
      <div className="w-full md:w-[350px] bg-slate-50 border-l border-slate-100 p-6 flex flex-col justify-between">
        
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-extrabold text-sm uppercase tracking-wide flex items-center gap-1.5">
              <ShoppingCart size={16} className="text-emerald-600" />
              {t("สรุปรายการรับยาปรุง", "Clinical Cart summary")}
            </h3>
            <span className="bg-emerald-250 text-emerald-900 text-xs px-2.5 py-0.5 rounded-full font-bold">
              {getCartItemsCount()}
            </span>
          </div>

          {/* Cart item listings */}
          <div className="space-y-3 max-h-[180px] overflow-y-auto pr-1">
            {Object.keys(cart).length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center italic">{t("รถเข็นว่างเปล่า เลือกยาที่จะสั่งซื้อด่วน", "Your clinical cart is clear.")}</p>
            ) : (
              Object.entries(cart).map(([id, qty]) => {
                const item = meds.find(m => m.id === id);
                if (!item) return null;
                return (
                  <div key={id} className="flex justify-between items-center bg-white border border-slate-150 p-2 rounded-xl">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-800 truncate">{language === "th" ? item.nameTh : item.nameEn}</p>
                      <p className="text-[10px] text-emerald-600 font-mono">฿{item.price} &times; {qty}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQty(id, -1)} className="w-5 h-5 bg-slate-200 hover:bg-slate-300 rounded font-bold text-xs flex items-center justify-center">-</button>
                      <span className="text-xs font-bold">{qty}</span>
                      <button onClick={() => updateQty(id, 1)} className="w-5 h-5 bg-slate-200 hover:bg-slate-300 rounded font-bold text-xs flex items-center justify-center">+</button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Token integration for Prescription check */}
          <div className="bg-white border border-slate-200/80 p-3.5 rounded-2xl space-y-2">
            <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">
              {t("กรอกรหัสเอกสารใบสั่งแพทย์คุณหมอ", "Specialist Diagnosis Token")}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-xs font-mono font-bold uppercase focus:outline-none"
                placeholder="MD-4930"
                value={prescriptionToken}
                onChange={(e) => setPrescriptionToken(e.target.value)}
              />
              <button
                onClick={verifyPrescription}
                className="bg-sky-900 text-white font-bold text-[10px] px-3 rounded-xl hover:bg-sky-950"
              >
                {t("ยืนยัน", "Verify")}
              </button>
            </div>
          </div>
        </div>

        {/* Pricing calculations total */}
        <div className="space-y-4 pt-4 border-t border-slate-200">
          {feedback && (
            <div className="bg-emerald-50 text-emerald-800 text-[10px] font-bold p-2 rounded-xl border border-emerald-100">
              {feedback}
            </div>
          )}

          <div className="space-y-1 text-slate-600 text-xs">
            <div className="flex justify-between">
              <span>{t("ราคารวมค่าบริการหยิบห่อปกติ", "Intermediary Total")}</span>
              <span className="font-bold">฿{getCartTotal()}</span>
            </div>
            {isPrescriptionVerified && (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>{t("ส่วนลดใบสั่งแพทย์ (10%)", "Clinical Discount (10%)")}</span>
                <span>-฿{Math.round(getCartTotal() * 0.1)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-900 border-t border-slate-200/60 pt-2 text-sm font-black">
              <span>{t("ยอดรวมสุทธิโรงพยาบาล", "Secured Grand Total")}</span>
              <span className="text-emerald-700 font-mono">฿{Math.round(isPrescriptionVerified ? getCartTotal() * 0.9 : getCartTotal())}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={getCartItemsCount() === 0}
            className={`w-full py-3 rounded-2xl text-xs font-black tracking-wide text-white text-center transition-all ${
              getCartItemsCount() > 0 
                ? "bg-slate-900 hover:bg-slate-950 shadow-md shadow-slate-100 cursor-pointer" 
                : "bg-slate-300 cursor-not-allowed"
            }`}
          >
            {t("ลงลายเซ็นจำหน่ายจ่ายยาเวชภัณฑ์", "Authorize & Dispatch Pharmacy Order")}
          </button>
        </div>

      </div>

    </div>
  );
}
