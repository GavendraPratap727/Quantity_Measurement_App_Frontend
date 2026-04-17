import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  loginForm!: FormGroup;
  signupForm!: FormGroup;
  activeForm: 'login' | 'signup' = 'login';
  loginMessage = '';
  signupMessage = '';
  loginMessageType: 'success' | 'error' | '' = '';
  signupMessageType: 'success' | 'error' | '' = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.initializeForms();
  }

  initializeForms(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.signupForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    });
  }

  switchForm(form: 'login' | 'signup'): void {
    this.activeForm = form;
    this.loginMessage = '';
    this.signupMessage = '';
  }

  handleLogin(): void {
    if (this.loginForm.invalid) {
      this.loginMessage = 'Please fill in all fields correctly';
      this.loginMessageType = 'error';
      return;
    }

    this.isLoading = true;
    this.loginMessage = 'Connecting...';
    this.loginMessageType = '';

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (response: any) => {
        if (response.token) {
          this.authService.setAuthToken(response.token);
          this.authService.setCurrentUser({
            email: email,
            name: email.split('@')[0],
            isGuest: false,
            token: response.token
          });
          this.loginMessage = 'Login successful! Redirecting...';
          this.loginMessageType = 'success';
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 1000);
        }
      },
      error: (error: any) => {
        this.isLoading = false;
        const errorMsg = error.error?.message || error.error?.error || 'Login failed';
        this.loginMessage = errorMsg;
        this.loginMessageType = 'error';
      }
    });
  }

  handleSignup(): void {
    if (this.signupForm.invalid) {
      this.signupMessage = 'Please fill in all fields correctly';
      this.signupMessageType = 'error';
      return;
    }

    const { name, email, password, confirmPassword } = this.signupForm.value;

    if (password !== confirmPassword) {
      this.signupMessage = 'Passwords do not match';
      this.signupMessageType = 'error';
      return;
    }

    this.isLoading = true;
    this.signupMessage = 'Creating account...';
    this.signupMessageType = '';

    this.authService.signup(name, email, password).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        this.signupMessage = 'Account created! Switching to login...';
        this.signupMessageType = 'success';
        setTimeout(() => {
          this.switchForm('login');
          this.loginForm.patchValue({ email });
        }, 1500);
      },
      error: (error: any) => {
        this.isLoading = false;
        const errorMsg = error.error?.message || error.error?.error || 'Failed to create account';
        this.signupMessage = errorMsg;
        this.signupMessageType = 'error';
      }
    });
  }

  loginAsGuest(): void {
    this.authService.loginAsGuest();
  }
}
