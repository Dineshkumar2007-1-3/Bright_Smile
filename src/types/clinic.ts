export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'doctors'
  | 'booking'
  | 'testimonials'
  | 'contact'
  | 'admin';

export type ServiceCategory =
  | 'All'
  | 'Preventive'
  | 'Restorative'
  | 'Cosmetic'
  | 'Orthodontics'
  | 'Surgical'
  | 'Pediatric';

export type ServiceIconKey =
  | 'checkup'
  | 'cleaning'
  | 'whitening'
  | 'root-canal'
  | 'implant'
  | 'braces'
  | 'extraction'
  | 'pediatric'
  | 'cosmetic';

export interface DentalService {
  id: string;
  name: string;
  category: Exclude<ServiceCategory, 'All'>;
  shortDescription: string;
  fullDescription: string;
  duration: string;
  demoPriceRange: string;
  iconKey: ServiceIconKey;
  image?: string;
  accentTone: 'teal' | 'sky' | 'aqua' | 'slate';
  featured?: boolean;
  steps: string[];
  benefits: string[];
  recommendedDoctorId: string;
  faq: {
    question: string;
    answer: string;
  }[];
}

export interface DoctorProfile {
  id: string;
  name: string;
  qualification: string;
  specialization: string;
  experienceYears: number;
  bio: string;
  image: string;
  focusAreas: string[];
  languages: string[];
  availableDays: string;
  registrationLabel: string;
}

export interface Testimonial {
  id: string;
  patientName: string;
  roleOrContext: string;
  treatment: string;
  rating: number;
  dateLabel: string;
  quote: string;
  outcome: string;
}

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface Appointment {
  id: string;
  userId: string;
  patientName: string;
  email: string;
  phone: string;
  serviceId: string;
  serviceName: string;
  doctorId: string;
  doctorName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  slotId: string;
  message: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ContactInquiry {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ToastNotice {
  id: number;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}
