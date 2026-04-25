export interface BaseApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  total_pages?: number;
  total_entries?: number;
}

export namespace ApiResponse {
  export interface DashboardBooking {
    booking_id: number;
    doctor_id: number;
    booking_date: string;
    booking_start_time: string;
    booking_end_time: string;
    latest_booking_date?: string;
    latest_booking_start_time?: string;
    latest_booking_end_time?: string;
    booking_duration: number;
    patient_id: number;
    booking_purpose: string;
    booking_reschedule_count: number;
    booking_fee: string;
    booking_commission: string;
    booking_total_charges: string;
    patient_name: string;
    patient_mobile: string;
    patient_email: string;
    patient_gender: number;
    patient_age: number;
    patient_district: string;
    patient_state_id: number;
    state_name: string;
    country_id: number;
    country_name: string;
    doctor_name: string;
    doctor_calendar_color?: string;
    specialization_name: string;
    qualification_degree: string;
    doctor_type_id: number;
    doctor_type_name: string;
  }

  export interface DashboardStats {
    total_bookings: number;
    today_bookings: number;
    total_doctors: number;
  }

  export interface DashboardData {
    success: boolean;
    message: string;
    dashboard: {
      stats: DashboardStats;
      bookings: DashboardBooking[];
    };
  }

  export interface LoginData {
    app_user_display_name: string;
    app_user_type: number;
    access_token: string;
    refresh_token: string;
  }

  export type Login = BaseApiResponse<LoginData>;

  export interface CountryItem {
    country_id: number;
    country_name: string;
  }
  export interface Countries {
    success: boolean;
    countries: CountryItem[];
  }

  export interface StateItem {
    state_id: number;
    state_name: string;
  }
  export interface States {
    success: boolean;
    states: StateItem[];
  }

  export interface DoctorTypeItem {
    doctor_type_id: number;
    doctor_type_name: string;
  }
  export interface DoctorTypes {
    success: boolean;
    doctor_types: DoctorTypeItem[];
  }

  export interface SpecializationItem {
    specialization_id: number;
    specialization_name: string;
  }
  export interface Specializations {
    success: boolean;
    specializations: SpecializationItem[];
  }

  export interface LanguageItem {
    language_id: number;
    language_name: string;
  }
  export interface Languages {
    success: boolean;
    languages: LanguageItem[];
  }

  export interface QualificationItem {
    qualification_id: number;
    qualification_degree: string;
  }
  export interface Qualifications {
    success: boolean;
    qualifications: QualificationItem[];
  }

  export interface PatientItem {
    patient_id: number;
    patient_name: string;
    patient_mobile: string;
    patient_email: string;
    patient_age: number;
    patient_gender: number;
    patient_district: string;
    patient_state_id: number;
    country_id: number;
  }

  export interface PatientsResponse {
    success: boolean;
    patients: PatientItem[];
  }

  export interface PatientDetailResponse {
    success: boolean;
    patient: PatientItem;
  }

  export interface PatientMutateResponse {
    success: boolean;
    patient_id: number;
    message: string;
  }

  export interface BookingCreateResponse {
    success: boolean;
    booking_id: number;
    message: string;
  }

  export interface DoctorListItem {
    doctor_id: number;
    doctor_name: string;
    doctor_type_id: number;
    doctor_type_name: string;
    specialization_id: number;
    specialization_name: string;
  }

  export interface Doctors {
    success: boolean;
    doctors: DoctorListItem[];
  }

  export interface DoctorLanguage {
    doctor_language_id: number;
    doctor_id: number;
    language_id: number;
    language_name: string;
  }

  export interface DoctorItem {
    doctor_id: number;
    doctor_name: string;
    doctor_email: string;
    doctor_mobile: string;
    doctor_photo: string;
    doctor_address: string;
    doctor_experience_years: number;
    doctor_consultation_charge: string;
    doctor_total_charges: string;
    doctor_commission_percentage: string;
    doctor_about: string;
    doctor_area_of_expertise: string;
    doctor_session_duration: number;
    doctor_session_type: number;
    doctor_calendar_color?: string;
    doctor_languages: DoctorLanguage[];
    specialization_id: number;
    doctor_qualification_id: number;
    doctor_status: number;
  }

  export interface DoctorsDetail {
    success: boolean;
    doctors: DoctorItem[];
  }

  export interface RouteParams {
    id?: string;
  }

  export interface BookingRescheduleResponse {
    success: boolean;
    message: string;
  }

  export interface CalendarEvent {
    id: string;
    title: string;
    start: string;
    end: string;
    backgroundColor: string;
    borderColor: string;
    textColor: string;
    extendedProps: {
      booking: DashboardBooking;
      doctorName: string;
      rescheduleCount: number;
    };
  }
}

export namespace Payload {
  export interface BookingReschedule {
    booking_id: number;
    new_booking_date: string;
    new_booking_start_time: string;
    booking_reschedule_reason: string;
  }

  export interface Login {
    email: string;
    password: string;
  }

  export interface LoginForm {
    username: string;
    password: string;
  }

  export interface BookingCreate {
    doctor_id: number;
    booking_date: string;
    booking_start_time: string;
    booking_purpose: string;
    booking_consultation_mode: number;
    patient_info: {
      patient_name: string;
      patient_age: number;
      patient_gender: number;
      patient_mobile: string;
      patient_email: string;
      patient_state_id: number;
      patient_district: string;
    };
  }

  export interface DoctorCreate {
    doctor_name: string;
    doctor_email: string;
    doctor_password?: string;
    doctor_mobile: string;
    doctor_photo: string;
    doctor_address: string;
    country?: number;
    doctor_state_id: number;
    district?: string;
    doctor_type_id?: number;
    specialization_id: number;
    doctor_qualification_id: number;
    doctor_experience_years: number;
    doctor_consultation_charge: number;
    doctor_commission_percentage: number;
    doctor_gender: number;
    doctor_about: string;
    doctor_area_of_expertise: string;
    doctor_session_duration: number;
    doctor_session_type: number;
    doctor_calendar_color: string;
    doctor_status: number;
    doctor_languages: number[];
  }
}

export namespace Entity {
  export interface AuthUser {
    displayName: string;
    userType: number;
    accessToken: string;
    refreshToken: string;
  }

  export interface DoctorRegistrationData {
    name: string;
    email: string;
    password: string;
    phone: string;
    doctorType: string;
    serviceType: string;
    specialization: string;
    qualification: string;
    experience: number;
    consultationCharge: number;
    commission?: number;
    languages: string[];
    about: string;
    address: string;
    country: string;
    state: string;
    district: string;
    photo?: string;
    calendarColor?: string;
    sessionDuration?: number;
    sessionType?: string;
    areaOfExpertise?: string;
    gender?: string;
  }

  export interface Doctor {
    id: number;
    name: string;
    email: string;
    password?: string;
    phone: string;
    doctorType: string;
    serviceType: string;
    specialization: string;
    qualification: string;
    experience: number;
    consultationCharge: number;
    commission?: number;
    languages: string[];
    about: string;
    address: string;
    country: string;
    state: string;
    district: string;
    photo?: string;
    calendarColor?: string;
    sessionDuration?: number;
    sessionType?: string;
    areaOfExpertise?: string;
    gender?: string;
    roleId: number;
  }

  export interface PatientInfo {
    name: string;
    age: number;
    gender: string;
    phone: string;
    location: string;
    email: string;
  }

  export interface Appointment {
    id: string;
    doctorId: number;
    patientInfo: PatientInfo;
    date: string;
    time: string;
    duration: number;
    status: 'scheduled' | 'rescheduled' | 'completed' | 'cancelled';
    rescheduleCount: number;
    createdAt: string;
    rescheduleHistory?: RescheduleHistory[];
  }

  export interface RescheduleHistory {
    fromDate: string;
    fromTime: string;
    toDate: string;
    toTime: string;
    rescheduledBy: 'admin' | 'doctor';
    rescheduledAt: string;
  }

  export interface DoctorOption {
    value: number;
    label: string;
    doctor_type_name: string;
    specialization_name: string;
  }

  export interface LocationState {
    doctor?: any;
    selectedDate?: string;
    selectedTime?: string;
    mode?: 'new' | 'view';
    doctorId?: number;
  }

  export interface PatientFormData {
    fullName: string;
    age: string;
    gender: 'male' | 'female' | 'other' | '';
    phone: string;
    country_id: number | null;
    state_id: number | null;
    district: string;
    email: string;
    reason: string;
  }
}
