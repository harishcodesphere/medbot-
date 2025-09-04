import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';

export interface Patient {
  id: number;
  ticket_number?: number;
  name: string;
  age: number;
  gender?: string;
  phone_number?: string;
  emergency_contact?: string;
  blood_group?: string;
  address?: string;
  complaint: string;
  medical_history?: string;
  current_medications?: string;
  arrival_time: string;
  heart_rate?: number;
  blood_pressure_systolic?: number;
  blood_pressure_diastolic?: number;
  temperature?: number;
  oxygen_saturation?: number;
  respiratory_rate?: number;
  blood_sugar?: number;
  weight?: number;
  triage_records: TriageRecord[];
  current_triage_level?: string;
  wait_time_minutes?: number;
  isAnalyzing?: boolean;
  initial_assessment?: string;
  treatment_plan?: string;
  special_instructions?: string;
}

export interface TriageRecord {
  id: number;
  patient_id: number;
  staff_id?: number;
  triage_level: string;
  assessment_notes?: string;
  ai_recommendations?: string;
  created_at: string;
  updated_at?: string;
}

export interface AnalyticsSummary {
  total_patients: number;
  critical_patients: number;
  urgent_patients: number;
  standard_patients: number;
  non_urgent_patients: number;
  average_wait_time: number;
  critical_wait_time: number;
  urgent_wait_time: number;
  standard_wait_time: number;
  non_urgent_wait_time: number;
}

export interface HourlyArrival {
  hour: number;
  count: number;
}

export interface TriageDistribution {
  level: string;
  count: number;
  percentage: number;
}

export interface PerformanceMetrics {
  wait_time_by_category: { [key: string]: number };
  staff_utilization: number;
  bed_occupancy: number;
}

export interface AIInsights {
  predicted_peak_time: string;
  staffing_recommendations: string[];
  bed_demand_prediction: number;
  smart_recommendations: string[];
}

// Staff interfaces
export interface Staff {
  id: number;
  name: string;
  role: string;
  email: string;
  is_active: boolean;
  department?: string;
  phone?: string;
  shift?: string;
}

export interface StaffCreate {
  name: string;
  role: string;
  email: string;
  is_active?: boolean;
  department?: string;
  phone?: string;
  shift?: string;
}

export interface StaffUpdate {
  name?: string;
  role?: string;
  email?: string;
  is_active?: boolean;
  department?: string;
  phone?: string;
  shift?: string;
}

export interface StaffPerformance {
  staff_id: number;
  staff_name: string;
  role: string;
  patients_handled: number;
  average_response_time: number;
  triage_accuracy: number;
  critical_cases_handled: number;
  last_active: string;
}

export interface StaffSchedule {
  staff_id: number;
  staff_name: string;
  role: string;
  shift_start: string;
  shift_end: string;
  current_status: string;
  assigned_patients: number;
}

export interface StaffPortalStats {
  total_staff: number;
  active_staff: number;
  doctors_on_duty: number;
  nurses_on_duty: number;
  staff_utilization: number;
  average_response_time: number;
  critical_case_handling: number;
  staff_performance: StaffPerformance[];
}

// Communication Hub interfaces
export interface ChatRoom {
  id: number;
  name: string;
  room_type: string;
  participants: number[];
  created_at: string;
}

export interface Message {
  id: number;
  content: string;
  message_type: string;
  case_id?: number;
  staff_id: number;
  timestamp: string;
  sender_name?: string;
  sender_role?: string;
}

export interface FileUpload {
  id: number;
  filename: string;
  file_type: string;
  file_size: number;
  uploaded_by: number;
  case_id?: number;
  content_hash: string;
}

// Patient Chatbot interfaces
export interface PatientHealthData {
  patient_id: number;
  age: number;
  blood_pressure?: string;
  weight?: number;
  height?: number;
  medical_history: string[];
  current_medications: string[];
  allergies: string[];
}

export interface ChatMessage {
  patient_id: number;
  message: string;
  timestamp: string;
  is_bot: boolean;
}

export interface HealthAnalysis {
  health_score: number;
  ai_insight: string;
  recommendations: string[];
  risk_factors: string[];
  next_steps: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'http://localhost:8000/api/v1';

  constructor(private http: HttpClient) { }

  // Patient endpoints
  getPatients(search?: string, triageLevel?: string): Observable<Patient[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (triageLevel) params = params.set('triage_level', triageLevel);
    
    return this.http.get<Patient[]>(`${this.baseUrl}/patients`, { params })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  getPatient(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/patients/${id}`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  createPatient(patient: Partial<Patient>): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, patient)
      .pipe(
        catchError(this.handleError)
      );
  }

  updatePatient(id: number, updates: Partial<Patient>): Observable<Patient> {
    return this.http.put<Patient>(`${this.baseUrl}/patients/${id}`, updates)
      .pipe(
        catchError(this.handleError)
      );
  }

  deletePatient(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/patients/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  // Triage endpoints
  createTriageRecord(patientId: number, triage: Partial<TriageRecord>): Observable<TriageRecord> {
    return this.http.post<TriageRecord>(`${this.baseUrl}/patients/${patientId}/triage`, triage)
      .pipe(
        catchError(this.handleError)
      );
  }

  updateTriageRecord(patientId: number, triageId: number, updates: Partial<TriageRecord>): Observable<TriageRecord> {
    return this.http.put<TriageRecord>(`${this.baseUrl}/patients/${patientId}/triage/${triageId}`, updates)
      .pipe(
        catchError(this.handleError)
      );
  }

  // Analytics endpoints
  getAnalyticsSummary(): Observable<AnalyticsSummary> {
    return this.http.get<AnalyticsSummary>(`${this.baseUrl}/analytics/summary`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  getHourlyArrival(date?: string): Observable<HourlyArrival[]> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    
    return this.http.get<HourlyArrival[]>(`${this.baseUrl}/analytics/hourly-arrivals`, { params })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  getTriageDistribution(days: number = 1): Observable<TriageDistribution[]> {
    const params = new HttpParams().set('days', days.toString());
    
    return this.http.get<TriageDistribution[]>(`${this.baseUrl}/analytics/triage-distribution`, { params })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  getPerformanceMetrics(): Observable<PerformanceMetrics> {
    return this.http.get<PerformanceMetrics>(`${this.baseUrl}/analytics/performance`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // AI endpoints
  getAIInsights(): Observable<AIInsights> {
    return this.http.get<AIInsights>(`${this.baseUrl}/analytics/ai-insights`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  analyzeTriage(patientId: number, vitals: any, complaint: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/ai/triage`, {
      patient_id: patientId,
      vitals,
      complaint
    }).pipe(
      catchError(this.handleError)
    );
  }

  runBatchAIAnalysis(patientIds: number[]): Observable<any> {
    return this.http.post(`${this.baseUrl}/ai/batch-triage`, { patient_ids: patientIds }).pipe(
      catchError(this.handleError)
    );
  }

  validateTriageDecision(patientId: number, staffTriageLevel: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/ai/validate-triage`, {
      patient_id: patientId,
      staff_triage_level: staffTriageLevel
    }).pipe(
      catchError(this.handleError)
    );
  }

  // Staff endpoints
  getStaff(role?: string, isActive?: boolean): Observable<Staff[]> {
    let params = new HttpParams();
    if (role) params = params.set('role', role);
    if (isActive !== undefined) params = params.set('is_active', isActive.toString());
    
    return this.http.get<Staff[]>(`${this.baseUrl}/staff`, { params })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  getStaffMember(staffId: number): Observable<Staff> {
    return this.http.get<Staff>(`${this.baseUrl}/staff/${staffId}`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  createStaff(staff: StaffCreate): Observable<Staff> {
    return this.http.post<Staff>(`${this.baseUrl}/staff`, staff)
      .pipe(
        catchError(this.handleError)
      );
  }

  updateStaff(staffId: number, updates: StaffUpdate): Observable<Staff> {
    return this.http.put<Staff>(`${this.baseUrl}/staff/${staffId}`, updates)
      .pipe(
        catchError(this.handleError)
      );
  }

  deleteStaff(staffId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/staff/${staffId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  deactivateStaff(staffId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/staff/${staffId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  getStaffPortalStats(): Observable<StaffPortalStats> {
    return this.http.get<StaffPortalStats>(`${this.baseUrl}/staff/portal/stats`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  getStaffPerformance(role?: string): Observable<StaffPerformance[]> {
    let params = new HttpParams();
    if (role) params = params.set('role', role);
    
    return this.http.get<StaffPerformance[]>(`${this.baseUrl}/staff/performance`, { params })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  getStaffSchedule(): Observable<StaffSchedule[]> {
    return this.http.get<StaffSchedule[]>(`${this.baseUrl}/staff/schedule`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  // Communication Hub methods
  getStaffChatRooms(staffId: number): Observable<ChatRoom[]> {
    return this.http.get<ChatRoom[]>(`${this.baseUrl}/chat/rooms/${staffId}`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  createChatRoom(roomData: any): Observable<ChatRoom> {
    return this.http.post<ChatRoom>(`${this.baseUrl}/chat/rooms`, roomData)
      .pipe(
        catchError(this.handleError)
      );
  }

  getRoomMessages(roomId: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.baseUrl}/chat/rooms/${roomId}/messages`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  sendMessage(roomId: number, messageData: any): Observable<Message> {
    return this.http.post<Message>(`${this.baseUrl}/chat/rooms/${roomId}/messages`, messageData)
      .pipe(
        catchError(this.handleError)
      );
  }

  uploadFile(file: File, caseId?: number, staffId?: number): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    if (caseId) formData.append('case_id', caseId.toString());
    if (staffId) formData.append('staff_id', staffId.toString());
    
    return this.http.post<any>(`${this.baseUrl}/communication/chat/upload-file`, formData)
      .pipe(
        catchError(this.handleError)
      );
  }

  // Patient Chatbot methods
  analyzePatientHealth(healthData: PatientHealthData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/chat/analyze-health`, healthData);
  }

  uploadMedicalDocument(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/chat/upload-document`, formData);
  }

  sendChatMessage(messageData: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/chat/send-message`, messageData);
  }

  getChatHistory(patientId: number): Observable<ChatMessage[]> {
    return this.http.get<ChatMessage[]>(`${this.baseUrl}/chat/history/${patientId}`);
  }

  // Error handling
  private handleError(error: any) {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
    } else {
      // Server-side error
      errorMessage = error.status ? 
        `Error Code: ${error.status}\nMessage: ${error.message}` : 
        'Server error';
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
