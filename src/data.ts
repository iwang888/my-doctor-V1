import { Medication } from "./types";

export const initialMedications: Medication[] = [
  {
    id: "med-1",
    nameTh: "พาราเซตามอล 500มก",
    nameEn: "Paracetamol 500mg",
    categoryTh: "ยาลดไข้ บรรเทาปวด",
    categoryEn: "Analgesic & Antipyretic",
    dosageTh: "ครั้งละ 1 เม็ด ทุก 4-6 ชั่วโมง หลังอาหารทันที",
    dosageEn: "1 tablet every 4-6 hours immediately after meals",
    descriptionTh: "ใช้สำหรับบรรเทาอาการปวดเล็กน้อยถึงปานกลางและลดไข้",
    descriptionEn: "Used for relieving mild to moderate pain and reducing fever.",
    price: 45,
    stock: 250
  },
  {
    id: "med-2",
    nameTh: "อะม็อกซีซิลลิน 500มก",
    nameEn: "Amoxicillin 500mg",
    categoryTh: "ยาฆ่าเชื้อ / ยาปฏิชีวนะ",
    categoryEn: "Antibiotics",
    dosageTh: "ครั้งละ 1 เม็ด วันละ 3 ครั้ง หลังอาหารทันที (กินติดต่อกันจนกว่ายาจะหมด)",
    dosageEn: "1 tablet 3 times daily after meals (complete the full course)",
    descriptionTh: "รักษาการติดเชื้อแบคทีเรียในระบบทางเดินหายใจและผิวหนัง",
    descriptionEn: "Treats bacterial infections in the respiratory tract and skin.",
    price: 180,
    stock: 85
  },
  {
    id: "med-3",
    nameTh: "ไซรับแก้แพ้คลอเฟนิรามีน",
    nameEn: "Chlorpheniramine Syrup",
    categoryTh: "ยาแก้แพ้ ลดน้ำมูก",
    categoryEn: "Antihistamine",
    dosageTh: "ครั้งละ 1 ช้อนชา วันละ 2 ครั้ง เช้า-เย็น หลังอาหาร",
    dosageEn: "1 teaspoon 2 times daily (morning and evening) after meals",
    descriptionTh: "บรรเทาอาการแพ้ บรรเทาน้ำมูกไหลคันจมูกหรือตา",
    descriptionEn: "Relieves allergic conditions, runny nose, and itching eyes.",
    price: 75,
    stock: 120
  },
  {
    id: "med-4",
    nameTh: "ยาลดกรดกาวิสคอน",
    nameEn: "Gaviscon Liquid Suspension",
    categoryTh: "ยาระบบทางเดินอาหาร",
    categoryEn: "Gastrointestinal Medicine",
    dosageTh: "ครั้งละ 1-2 ซอง เมื่อมีอาการหรือหลังอาหารทันที",
    dosageEn: "1-2 sachets when symptoms occur or right after meals",
    descriptionTh: "บรรเทาอาการแสบร้อนกลางอกเนื่องจากกรดไหลย้อนและอาหารไม่ย่อย",
    descriptionEn: "Relieves heartburn from acid reflux and indigestion.",
    price: 320,
    stock: 45
  },
  {
    id: "med-5",
    nameTh: "วิตามินซีคอมเพล็กซ์ 1000มก",
    nameEn: "Vitamin C Complex 1000mg",
    categoryTh: "วิตามินบำรุง",
    categoryEn: "Supplements",
    dosageTh: "ครั้งละ 1 เม็ด วันละ 1 ครั้ง พร้อมอาหารเช้า",
    dosageEn: "1 tablet daily with breakfast",
    descriptionTh: "ช่วยบำรุงสุขภาพ เสริมสร้างภูมิคุ้มกันร่างกายและบำรุงผิวพรรณ",
    descriptionEn: "Strengthens immune system and enhances antioxidant health.",
    price: 490,
    stock: 150
  }
];

export const nearbyHospitals = [
  {
    id: "hosp-1",
    nameTh: "โรงพยาบาลสมิติเวช สุขุมวิท",
    nameEn: "Samitivej Sukhumvit Hospital",
    distance: "1.2 กม.",
    distanceVal: 1.2,
    phone: "02-022-2222",
    rating: 4.8,
    latOffset: 0.005,
    lngOffset: -0.008,
    specialty: "ศูนย์ผู้ป่วยและฉุกเฉินระดับพรีเมียม 24 ชม.",
    specialtyEn: "Premium 24-Hour Emergency & ICU Unit"
  },
  {
    id: "hosp-2",
    nameTh: "โรงพยาบาลกรุงเทพ อินเตอร์เนชั่นแนล",
    nameEn: "Bangkok International Hospital",
    distance: "3.4 กม.",
    distanceVal: 3.4,
    phone: "02-310-3000",
    rating: 4.9,
    latOffset: -0.012,
    lngOffset: 0.015,
    specialty: "สถาบันหัวใจและการผ่าตัดกระดูกชั้นนำ",
    specialtyEn: "Leading Cardiac & Orthopedic Surgery Center"
  },
  {
    id: "hosp-3",
    nameTh: "โรงพยาบาลบำรุงราษฎร์ อินเตอร์ฯ",
    nameEn: "Bumrungrad International Hospital",
    distance: "5.1 กม.",
    distanceVal: 5.1,
    phone: "02-066-8888",
    rating: 4.9,
    latOffset: 0.009,
    lngOffset: 0.012,
    specialty: "ศูนย์รักษามะเร็งและผู้ป่วยวิกฤตนานาชาติ",
    specialtyEn: "World-Class Oncology & Critical Care Unit"
  },
  {
    id: "hosp-4",
    nameTh: "โรงพยาบาลเปาโล เมโมเรียล พหลโยธิน",
    nameEn: "Paolo Hospital Phaholyothin",
    distance: "7.8 กม.",
    distanceVal: 7.8,
    phone: "02-271-7000",
    rating: 4.6,
    latOffset: 0.022,
    lngOffset: -0.018,
    specialty: "ศูนย์รักษากล้ามเนื้อหัวใจขาดเลือดฉุกเฉิน",
    specialtyEn: "Emergency Myocardial Infarction Center"
  }
];

export interface BMICategory {
  min: number;
  max: number;
  labelTh: string;
  labelEn: string;
  color: string;
  advicesTh: string[];
  advicesEn: string[];
}

export const bmiCategories: BMICategory[] = [
  {
    min: 0,
    max: 18.5,
    labelTh: "น้ำหนักน้อย / ผอมกว่ามาตรฐาน",
    labelEn: "Underweight",
    color: "text-sky-500 bg-sky-50 border-sky-200",
    advicesTh: [
      "ควรเน้นอาหารโปรตีนคุณภาพสูง เช่น ไข่ เนื้อปลา อกไก่",
      "ออกกำลังกายแบบมีแรงต้าน (Weight Training) เพื่อเพิ่มกล้ามเนื้อ",
      "รับประทานอาหารให้บ่อยมื้อขึ้น และเพิ่มแหล่งไขมันที่ดี เช่น ถั่ว เมล็ดพืช อะโวคาโด"
    ],
    advicesEn: [
      "Focus on high-quality protein inside eggs, fish, skinless chicken breast.",
      "Engage in resistance weight training exercises to safely build muscle mass.",
      "Increase eating frequency and ingest healthy fat sources like walnuts, almonds, avocados."
    ]
  },
  {
    min: 18.5,
    max: 22.9,
    labelTh: "สุขภาพดี / น้ำหนักสมส่วน",
    labelEn: "Normal / Healthy Weight",
    color: "text-emerald-600 bg-emerald-50 border-emerald-200",
    advicesTh: [
      "รักษาสิ่งที่ดีไว้ ทานอาหารให้ครบ 5 หมู่ในสัดส่วนที่เหมาะสม",
      "คาร์ดิโอขั้นต่ำ 150 นาทีต่อสัปดาห์ร่วมกับการสร้างกล้ามเนื้อ",
      "ควบคุมดูแลการนอนดื่มน้ำอย่างน้อยวันละ 2-3 ลิตร"
    ],
    advicesEn: [
      "Maintain your current healthy habits. Eat balanced wholesome meals.",
      "Do at least 150 minutes of cardiovascular activities weekly paired with resistance workouts.",
      "Prioritize regular sleep quality and consume at least 2-3 liters of clean water daily."
    ]
  },
  {
    min: 23,
    max: 24.9,
    labelTh: "น้ำหนักเกิน / เริ่มอ้วน",
    labelEn: "Overweight / Pre-obese",
    color: "text-amber-500 bg-amber-50 border-amber-200",
    advicesTh: [
      "ลดปริมาณน้ำตาล คาร์โบไฮเดรตแปรรูป และขนมขบเคี้ยว",
      "เน้นทานผักผลไม้ชนิดน้ำตาลต่ำและควบคุมควบคุมแคลอรี",
      "เพิ่มกิจกรรมประจำเป็นการเดิน 8,000-10,000 ก้าวต่อวัน"
    ],
    advicesEn: [
      "Cut down on processed sugars, refined carbohydrates, and sweet snacks.",
      "Ensure half of your plate consists of non-starchy vegetables and lean proteins.",
      "Increase daily physical activities like marching 8,000 - 10,000 step counts."
    ]
  },
  {
    min: 25,
    max: 99,
    labelTh: "โรคอ้วนขั้นอันตราย",
    labelEn: "Obese / Medical Obesity",
    color: "text-rose-500 bg-rose-50 border-rose-200",
    advicesTh: [
      "ลดของมัน พาสต้า ของทอด แนะนำเปลี่ยนเป็นวิธีการนึ่ง ตุ๋นต้ม",
      "ให้ความสำคัญกับการออกกำลังกายที่ไม่ส่งผลกระทบสะเทือนแรงข้อเข่า เช่น ว่ายน้ำ เดินเร็ว",
      "ควรปรึกษานักวิทยาศาสตร์โภชนาการหรือจองตรวจเลือดคอเลสเตอรอล"
    ],
    advicesEn: [
      "Highly limit saturated fats, excessive butter, and deep-fried dishes. Pivot to steaming/boiling.",
      "Switch to low-impact sports that spare knee joints like swimming or fast energetic walking.",
      "Highly advised to consult a clinical dietitian or book physical body screenings."
    ]
  }
];
