import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role-guard';
import { guestGuard } from './core/guards/guest-guard';
import { firstAccessGuard } from './core/guards/first-access-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },

  // Públicas (quem já está logado vai direto para a sua home)
  { path: 'login', title: 'Entrar · PetZone', canActivate: [guestGuard], loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', title: 'Criar conta · PetZone', canActivate: [guestGuard], loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
  { path: 'forgot-password', title: 'Esqueci minha senha · PetZone', loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) },
  { path: 'reset-password', title: 'Nova senha · PetZone', loadComponent: () => import('./features/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent) },
  { path: 'first-access', title: 'Primeiro acesso · PetZone', canActivate: [firstAccessGuard], loadComponent: () => import('./features/auth/first-access/first-access.component').then(m => m.FirstAccessComponent) },

  // Administrador: faixa escura com navegação (Agenda, Clientes)
  {
    path: 'admin',
    canActivate: [roleGuard('ADMIN')],
    loadComponent: () => import('./features/admin/shell/admin-shell.component').then(m => m.AdminShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'schedule' },
      { path: 'schedule', title: 'Agenda · PetZone', loadComponent: () => import('./features/admin/schedule/schedule.component').then(m => m.ScheduleComponent) },
      { path: 'clients', title: 'Clientes · PetZone', loadComponent: () => import('./features/admin/client-form/client-form.component').then(m => m.ClientFormComponent) },
    ],
  },

  // Cliente: barra de abas inferior (Início, Meus pets, Agendar)
  {
    path: 'client',
    canActivate: [roleGuard('CLIENT')],
    loadComponent: () => import('./features/client/tabs/client-tabs.component').then(m => m.ClientTabsComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'home', title: 'Início · PetZone', loadComponent: () => import('./features/client/home/home.component').then(m => m.HomeComponent) },
      { path: 'pets', title: 'Meus pets · PetZone', loadComponent: () => import('./features/client/pets/pets.component').then(m => m.PetsComponent) },
      { path: 'booking', title: 'Agendar serviço · PetZone', loadComponent: () => import('./features/client/booking/booking.component').then(m => m.BookingComponent) },
      { path: 'history', title: 'Histórico · PetZone', loadComponent: () => import('./features/client/history/history.component').then(m => m.HistoryComponent) },
      { path: 'profile', title: 'Meu perfil · PetZone', loadComponent: () => import('./features/client/profile/profile.component').then(m => m.ProfileComponent) },
    ],
  },

  { path: '**', redirectTo: 'login' },
];
