import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService, Usuario } from '../../services/docly.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: false
})
export class RegisterPage implements OnInit {
  nombre = '';
  email = '';
  password = '';
  confirmPassword = '';
  error: string | null = null;

  constructor(private router: Router, private doclyService: DoclyService) {}

  ngOnInit() {}

  async registrar() {
    if (!this.nombre.trim() || !this.email.trim() || !this.password || !this.confirmPassword) {
      this.error = 'Por favor, completa todos los campos.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }

    if (this.password.length < 4) {
      this.error = 'La contraseña debe tener al menos 4 caracteres.';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email.trim())) {
      this.error = 'Por favor, ingresa un correo electrónico válido.';
      return;
    }

    const u: Usuario = {
      nombre: this.nombre.trim(),
      email: this.email.trim(),
      password: this.password,
      fechaRegistro: Date.now()
    };

    await this.doclyService.guardarUsuario(u);
    await this.doclyService.setLogueado(true);
    // Por defecto activamos biometria en presentacion
    await this.doclyService.setHuellaActiva(true);
    await this.doclyService.setPinActivo(true);
    
    this.router.navigate(['/tabs/dashboard'], { replaceUrl: true });
  }

  volver() {
    this.router.navigate(['/welcome']);
  }

  irLogin() {
    this.router.navigate(['/login']);
  }
}
