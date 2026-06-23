export interface Doctor {
  id: string;
  name: string;
  nameEn: string;
  specialty: string;
  specialtyTh: string;
  available: boolean;
  avatar: string;
  rating: number;
  hospital: string;
  hospitalEn: string;
}

export interface UserData {
  fullName: string;
  phone: string;
  address: string;
  thaiId: string;
  biometricType: "face" | "fingerprint" | "none";
  isBiometricVerified: boolean;
  latitude: number;
  longitude: number;
}

export interface Appointment {
  id: string;
  doctorName: string;
  doctorNameEn: string;
  specialty: string;
  specialtyTh: string;
  dateTime: string;
  status: "Confirmed" | "Pending";
  email: string;
  sms: string;
}

export interface Medication {
  id: string;
  nameTh: string;
  nameEn: string;
  categoryTh: string;
  categoryEn: string;
  dosageTh: string;
  dosageEn: string;
  descriptionTh: string;
  descriptionEn: string;
  price: number;
  stock: number;
  qty?: number;
}

export interface HomeRequest {
  id: string;
  patientName: string;
  patientNameEn: string;
  type: string;
  typeEn: string;
  phone: string;
  address: string;
  status: string;
  statusTh: string;
  assignedNurse: string;
  assignedNurseEn: string;
  messages: Array<{
    sender: "doctor" | "patient" | "system";
    text: string;
    time: string;
  }>;
}
