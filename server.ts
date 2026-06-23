import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize GoogleGenAI SDK safely
const aiApiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (aiApiKey) {
  ai = new GoogleGenAI({
    apiKey: aiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// In-Memory Database for dynamic features
let visitorCount = 1482; // Web visitor counter
let doctorList = [
  {
    id: "doc-1",
    name: "ดร.นพ. อนันต์ ไพศาลสกุล",
    nameEn: "Dr. Anan Phaisansakul",
    specialty: "Cardiology",
    specialtyTh: "หัวใจและหลอดเลือด",
    available: true,
    avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&h=150&fit=crop",
    rating: 4.9,
    hospital: "สมิติเวช สุขุมวิท",
    hospitalEn: "Samitivej Sukhumvit"
  },
  {
    id: "doc-2",
    name: "พญ. สุพรรณิการ์ ขวัญดี",
    nameEn: "Dr. Supannikar Kwandee",
    specialty: "Pediatrics",
    specialtyTh: "กุมารเวชศาสตร์ (เด็ก)",
    available: true,
    avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop",
    rating: 4.8,
    hospital: "เคหะบางพลี เมดิคอล",
    hospitalEn: "Keha Bangplee Medical"
  },
  {
    id: "doc-3",
    name: "นพ. พลวัต ดุสิตานนท์",
    nameEn: "Dr. Polawat Dusitanon",
    specialty: "General Medicine",
    specialtyTh: "อายุรกรรมทั่วไป",
    available: false,
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&h=150&fit=crop",
    rating: 4.7,
    hospital: "บำรุงราษฎร์ อินเตอร์เนชั่นแนล",
    hospitalEn: "Bumrungrad International"
  },
  {
    id: "doc-4",
    name: "พญ. ชลดา รุ่งเรือง",
    nameEn: "Dr. Chonlada Rungreung",
    specialty: "Orthopedics",
    specialtyTh: "กระดูกและข้อ",
    available: true,
    avatar: "https://images.unsplash.com/photo-1594824813573-246434e33963?w=150&h=150&fit=crop",
    rating: 4.9,
    hospital: "กรุงเทพ คริสเตียน",
    hospitalEn: "Bangkok Christian Hospital"
  }
];

// Care requests for bedridden patients (dynamic db store)
let homeCareRequests: any[] = [
  {
    id: "req-1",
    patientName: "นาย สมศักดิ์ รักสงบ (สมมติ)",
    patientNameEn: "Mr. Somsak Raksangob (Mock)",
    type: "บำบัดฟื้นฟูหลังผ่าตัด",
    typeEn: "Post-surgery recovery rehab",
    phone: "081-234-5678",
    status: "Assigning Nurse",
    statusTh: "กำลังจัดหาพยาบาล",
    assignedNurse: "พว. ศิริพร สมดี",
    assignedNurseEn: "Nurse Siriporn Somdee",
    address: "123 หมู่ 4 ถ.สุขุมวิท เขตวัฒนา กรุงเทพฯ",
    messages: [
      { sender: "doctor", text: "สวัสดีครับคนไข้ อาการวันนี้ดีขึ้นไหมครับ?", time: "09:00" },
      { sender: "patient", text: "ปวดขานิดหน่อยครับหลังฝึกเดิน", time: "09:30" }
    ]
  }
];

// Track page visits
app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api/")) {
    visitorCount += 1;
  }
  next();
});

// Visitor Stats Endpoint
app.get("/api/admin/visitors", (req, res) => {
  res.json({ count: visitorCount });
});

// Submit/Register Doctor dynamically
app.post("/api/doctors/register", (req, res) => {
  const { name, nameEn, specialty, specialtyTh, hospital, hospitalEn, avatar } = req.body;
  
  if (!name || !specialty) {
    return res.status(400).json({ error: "Missing required doctor registration fields" });
  }

  const newDoc = {
    id: `doc-${Date.now()}`,
    name,
    nameEn: nameEn || name,
    specialty,
    specialtyTh: specialtyTh || specialty,
    available: true,
    avatar: avatar || "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&h=150&fit=crop",
    rating: 5.0,
    hospital: hospital || "โรงพยาบาลในเครือ MyDoctor",
    hospitalEn: hospitalEn || "MyDoctor Affiliate Hospital"
  };

  doctorList.unshift(newDoc);
  res.json({ success: true, doctor: newDoc });
});

// Fetch Doctors
app.get("/api/doctors", (req, res) => {
  res.json({ doctors: doctorList });
});

// Homebed Care requests
app.get("/api/homecare", (req, res) => {
  res.json({ requests: homeCareRequests });
});

app.post("/api/homecare/request", (req, res) => {
  const { patientName, patientNameEn, type, typeEn, phone, address } = req.body;
  const newReq = {
    id: `req-${Date.now()}`,
    patientName,
    patientNameEn: patientNameEn || patientName,
    type,
    typeEn: typeEn || type,
    phone,
    address,
    status: "Assigning Caregiver",
    statusTh: "กำลังจัดหาผู้ดูแล",
    assignedNurse: "พว. ศวิลา อารีวงษ์ (พยาบาลวิชาชีพ)",
    assignedNurseEn: "Nurse Sawila Areewong (RN)",
    messages: [
      { sender: "doctor", text: "ระบบได้รับคำขอแล้ว พยาบาลวิชาชีพพร้อมติดต่อคุณกลับครับ", time: "เมื่อครู่" }
    ]
  };
  homeCareRequests.unshift(newReq);
  res.json({ success: true, request: newReq });
});

// Live Chat inside bedridden request
app.post("/api/homecare/:id/chat", (req, res) => {
  const { id } = req.params;
  const { sender, text } = req.body;
  const request = homeCareRequests.find(r => r.id === id);
  if (request) {
    const time = new Date().toLocaleTimeString("th-TH", { hour: '2-digit', minute: '2-digit' });
    request.messages.push({ sender, text, time });
    
    // Simulate smart nurse reply after 1.5 seconds automatically
    if (sender === "patient") {
      setTimeout(() => {
        const autoReplies = [
          "รับทราบค่ะ เดี๋ยวพยาบาลกำลังเตรียมอุปกรณ์เดินทางไปประเมินอาการช่วงบ่ายค่ดนะคะ",
          "อาการเบื้องต้นพยายามให้คุณลุงนอนตะแคงเพื่อลดแผลกดทับก่อนนะคะ พยาบาลจะถึงในอีก 30 นาทีค่ะ",
          "อย่าลืมเตรียมเอกสารบัตรประชาชนคนไข้ไว้ด้วยนะคะ หมอกำลังตรวจสอบอาการย้อนหลัง",
          "ยาตัวใหม่ทานหลังอาหารทันทีเลยนะคะ หากมีอาการคลื่นไส้ให้โทรแจ้งทันทีค่ะ"
        ];
        const reply = autoReplies[Math.floor(Math.random() * autoReplies.length)];
        request.messages.push({ sender: "doctor", text: reply, time: "เมื่อครู่" });
      }, 1000);
    }

    res.json({ success: true, messages: request.messages });
  } else {
    res.status(404).json({ error: "Request not found" });
  }
});

// Dynamic AI Chat / Preliminary diagnostic screening utilizing Gemini
app.post("/api/gemini/chat", async (req, res) => {
  const { message, language, weight, symptomsHistory } = req.body;
  
  if (!ai) {
    // Graceful fallback if no API key is specified
    return res.json({
      reply: language === "th" 
        ? "ระบบปัญญาประดิษฐ์ (AI คุณหมอ) พร้อมใช้งานแล้ว แต่วิศวกรกำลังเปิดกุญแจเชื่อมต่อเซิร์ฟเวอร์หลักด่วน กรุณาตรวจสอบรหัสผ่าน API Key ในส่วน Secrets" 
        : "The AI system is initialized, but requires a valid API key config in the Secrets panel to retrieve diagnosis.",
      triage: "YELLOW",
      conditions: ["General Fatigue / อาการเหนื่อยล้าทั่วไป"],
      advice: language === "th" ? "กรุณานัดหมายแพทย์แผนกอายุรกรรมโดยเร็ว" : "Please consult a general medicine physician."
    });
  }

  try {
    const systemPrompt = `You are "Dr. MyDoctor", an extremely polite, highly prestigious private hospital AI Consultant speaking to a patient.
Your objective is to perform a professional preliminary screening and symptom triage:
1. Provide a detailed, easy-to-understand explanation of their symptoms in the user's language (Thai or English as requested).
2. Determine their diagnostic triage level. Choose exactly one of these labels: "GREEN" (Mild / Low risk, can manage at home), "YELLOW" (Moderate / Medium risk, should visit clinic or schedule normal appointment), "RED" (High risk / EMERGENCY, user must dial 1669 or go to ER immediately).
3. Recommend 2 to 3 possible conditions.
4. Give actionable private healthcare level advice and nutrition instructions.

Keep the tone highly professional, compassionate, and luxurious. Returning response as a strict JSON document of the shape:
{
  "reply": "Main message to the patient with explanation",
  "triage": "GREEN" or "YELLOW" or "RED",
  "conditions": ["Possible condition 1", "Possible condition 2"],
  "advice": "Actionable medical/dietary advice"
}`;

    const promptMessage = `User is asking in ${language === "th" ? "Thai language" : "English language"}.
Symptom raw text input: "${message}" 
User weight context if any: ${weight || "Not specified"}.
Please analyze and output ONLY the JSON structure. Do not wrap in markdown code fence.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        temperature: 0.7,
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ 
      error: "AI Generation failed",
      reply: "ขออภัยเป็นอย่างยิ่ง เกิดข้อผิดพลาดทางเทคนิคกับระบบวิเคราะห์ AI คุณหมอชั่วคราว กรุณาลองใหม่อีกครั้ง",
      triage: "YELLOW",
      conditions: ["System Overload / ระบบประมวลผลหนาแน่น"],
      advice: "แนะนำให้ลงทะเบียนนัดรักษาขั้นต้นกับหมอตัวจริงในแผนกที่ต้องการ"
    });
  }
});

// Server boot up and routing settings
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MyDoctor Medical Server] running on http://localhost:${PORT}`);
  });
}

startServer();
