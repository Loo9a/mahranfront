import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../../services/auth.service';
import { LoginRequest, SignupRequest } from '../../../models/auth.model';
import { apiErrorMessage } from '../../../shared/api-error';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-modal.component.html',
  styleUrl: './auth-modal.component.css',
})
export class AuthModalComponent implements OnInit {
  readonly authService = inject(AuthService);

  @Output() loggedIn = new EventEmitter<void>();

  activeTab: 'login' | 'signup' = 'login';
  loading = false;
  errorMessage = '';
  successMessage = '';
  showPassword = false;

  loginForm: LoginRequest = {
    username: '',
    password: '',
  };

  signupForm: SignupRequest = {
    username: '',
    email: '',
    password: '',
  };

  ngOnInit(): void {
    this.activeTab = this.authService.modalTab();
  }

  setTab(tab: 'login' | 'signup'): void {
    this.activeTab = tab;
    this.authService.modalTab.set(tab);
    this.errorMessage = '';
    this.successMessage = '';
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  selectDemoAccount(role: 'admin' | 'manager' | 'secretaire' | 'etudiant'): void {
    const creds = {
      admin: { username: 'admin', password: 'admin1234' },
      manager: { username: 'manager', password: 'manager1234' },
      secretaire: { username: 'secretaire', password: 'secretaire1234' },
      etudiant: { username: 'etudiant', password: 'etudiant1234' },
    };
    const c = creds[role];
    this.loginForm.username = c.username;
    this.loginForm.password = c.password;
    this.errorMessage = '';
  }

  onLogin(): void {
    if (!this.loginForm.username.trim() || !this.loginForm.password) {
      this.errorMessage = 'Veuillez saisir votre nom d’utilisateur et votre mot de passe.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.login({
      username: this.loginForm.username.trim(),
      password: this.loginForm.password,
    }).subscribe({
      next: () => {
        this.loading = false;
        this.loggedIn.emit();
        this.close();
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = apiErrorMessage(err);
      },
    });
  }

  onSignup(): void {
    const username = this.signupForm.username.trim();
    const email = this.signupForm.email.trim();
    const password = this.signupForm.password;

    if (!username || !email || !password) {
      this.errorMessage = 'Tous les champs sont obligatoires.';
      return;
    }

    if (password.length < 8) {
      this.errorMessage = 'Le mot de passe doit contenir au moins 8 caractères.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.authService.signup({
      username,
      email,
      password,
    }).subscribe({
      next: (res) => {
        this.loading = false;
        this.successMessage = res?.message || 'Votre compte a été créé avec succès ! Connectez-vous maintenant.';
        this.loginForm.username = username;
        this.loginForm.password = '';
        this.signupForm = { username: '', email: '', password: '' };
        this.activeTab = 'login';
        this.authService.modalTab.set('login');
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = apiErrorMessage(err);
      },
    });
  }

  close(): void {
    this.authService.closeModal();
  }
}
