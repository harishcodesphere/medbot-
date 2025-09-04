import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./landing-page/landing-page.component').then(m => m.LandingPageComponent)
  },
  {
    path: 'landing',
    loadComponent: () => import('./landing-page/landing-page.component').then(m => m.LandingPageComponent)
  },
  {
    path: 'patient-queue',
    loadComponent: () => import('./patient-queue/patient-queue.component').then(m => m.PatientQueueComponent)
  },
  {
    path: 'patient/:id',
    loadComponent: () => import('./patient-details/patient-details.component').then(m => m.PatientDetailsComponent)
  },
  {
    path: 'patient-add',
    loadComponent: () => import('./patient-add/patient-add.component').then(m => m.PatientAddComponent)
  },
  {
    path: 'admin-dashboard',
    loadComponent: () => import('./admin-dashboard/enhanced-admin-dashboard.component').then(m => m.EnhancedAdminDashboardComponent)
  },
  {
    path: 'medical-staff-portal',
    loadComponent: () => import('./components/medical-staff-portal/medical-staff-portal.component').then(m => m.MedicalStaffPortalComponent)
  },
  {
    path: 'triage',
    loadComponent: () => import('./patient-queue/patient-queue.component').then(m => m.PatientQueueComponent)
  },
  {
    path: '3d-showcase',
    loadComponent: () => import('./components/3d-showcase/3d-showcase.component').then(m => m.ThreeDShowcaseComponent)
  },
        {
        path: 'patient-chatbot',
        loadComponent: () => import('./components/patient-chatbot/patient-chatbot.component').then(m => m.PatientChatbotComponent)
      },
      {
        path: 'communication-hub',
        loadComponent: () => import('./components/enhanced-communication-hub/enhanced-communication-hub.component').then(m => m.EnhancedCommunicationHubComponent)
      },

  {
    path: '**',
    redirectTo: '/'
  }
];
