import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent, HttpEventType, HttpProgressEvent } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface UploadProgress {
  progress: number;
  loaded: number;
  total: number;
}

export interface UploadedFile {
  id: number;
  filename: string;
  original_name: string;
  file_size: number;
  file_type: string;
  upload_date: string;
  patient_id: number;
  file_url: string;
}

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  private baseUrl = 'http://localhost:8000/api/v1';

  constructor(private http: HttpClient) { }

  /**
   * Upload a single file for a patient
   */
  uploadFile(patientId: number, file: File): Observable<UploadedFile> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('patient_id', patientId.toString());

    return this.http.post<UploadedFile>(`${this.baseUrl}/patients/${patientId}/files`, formData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Upload multiple files for a patient
   */
  uploadMultipleFiles(patientId: number, files: File[]): Observable<UploadedFile[]> {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append(`files`, file);
    });
    formData.append('patient_id', patientId.toString());

    return this.http.post<UploadedFile[]>(`${this.baseUrl}/patients/${patientId}/files/batch`, formData)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Upload file with progress tracking
   */
  uploadFileWithProgress(patientId: number, file: File): Observable<UploadProgress | UploadedFile> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('patient_id', patientId.toString());

    return this.http.post<UploadedFile>(`${this.baseUrl}/patients/${patientId}/files`, formData, {
      reportProgress: true,
      observe: 'events'
    }).pipe(
      map((event: HttpEvent<any>) => {
        switch (event.type) {
          case HttpEventType.UploadProgress:
            const progress = event as HttpProgressEvent;
            return {
              progress: Math.round(100 * progress.loaded / (progress.total || 0)),
              loaded: progress.loaded,
              total: progress.total || 0
            } as UploadProgress;
          
          case HttpEventType.Response:
            return event.body as UploadedFile;
          
          default:
            return { progress: 0, loaded: 0, total: 0 } as UploadProgress;
        }
      }),
      catchError(this.handleError)
    );
  }

  /**
   * Get all files for a patient
   */
  getPatientFiles(patientId: number): Observable<UploadedFile[]> {
    return this.http.get<UploadedFile[]>(`${this.baseUrl}/patients/${patientId}/files`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Delete a file
   */
  deleteFile(fileId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/files/${fileId}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Download a file
   */
  downloadFile(fileId: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/files/${fileId}/download`, {
      responseType: 'blob'
    }).pipe(
      catchError(this.handleError)
    );
  }

  /**
   * Get file preview URL
   */
  getFilePreviewUrl(fileId: number): string {
    return `${this.baseUrl}/files/${fileId}/preview`;
  }

  /**
   * Validate file before upload
   */
  validateFile(file: File): { isValid: boolean; error?: string } {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (file.size > maxSize) {
      return {
        isValid: false,
        error: `File size exceeds 10MB limit. Current size: ${(file.size / 1024 / 1024).toFixed(2)} MB`
      };
    }

    if (!allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        error: `File type not supported. Allowed types: JPG, PNG, PDF, DOC, DOCX, XLS, XLSX`
      };
    }

    return { isValid: true };
  }

  /**
   * Get file type icon
   */
  getFileTypeIcon(fileType: string): string {
    if (fileType.startsWith('image/')) {
      return '📷'; // Image icon
    } else if (fileType === 'application/pdf') {
      return '📄'; // PDF icon
    } else if (fileType.includes('word')) {
      return '📝'; // Word document icon
    } else if (fileType.includes('excel') || fileType.includes('spreadsheet')) {
      return '📊'; // Excel icon
    } else {
      return '📎'; // Generic file icon
    }
  }

  /**
   * Format file size
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  private handleError(error: any) {
    let errorMessage = 'An error occurred during file upload';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
    } else {
      // Server-side error
      errorMessage = error.status ? 
        `Error Code: ${error.status}\nMessage: ${error.message}` : 
        'Server error during file upload';
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
