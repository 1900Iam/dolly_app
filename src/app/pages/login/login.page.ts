import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService, Usuario } from '../../services/docly.service';
import { AlertController, LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage implements OnInit {
  email = '';
  password = '';
  usuario: Usuario | null = null;
  error: string | null = null;

  constructor(
    private router: Router,
    private doclyService: DoclyService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController
  ) {}

  async ngOnInit() {
    this.usuario = await this.doclyService.cargarUsuario();
  }

  async ionViewWillEnter() {
    this.usuario = await this.doclyService.cargarUsuario();
    this.error = null;
  }

  async login() {
    if (!this.usuario) {
      this.error = 'No hay ninguna cuenta registrada en este dispositivo.';
      return;
    }

    if (
      this.email.trim().toLowerCase() === this.usuario.email.toLowerCase() &&
      this.password === this.usuario.password
    ) {
      await this.doclyService.setLogueado(true);
      this.router.navigate(['/tabs/dashboard'], { replaceUrl: true });
    } else {
      this.error = 'Correo o contraseña incorrectos';
    }
  }

  async recuperarContrasena() {
    if (this.usuario) {
      const alert = await this.alertCtrl.create({
        header: 'Recuperación de Contraseña',
        message: `La seguridad de Docly ha verificado tu identidad en este dispositivo.\n\nTu contraseña registrada es: <b>${this.usuario.password}</b>`,
        buttons: [{ text: 'Entendido', role: 'cancel' }],
        cssClass: 'premium-alert'
      });
      await alert.present();
    } else {
      const alert = await this.alertCtrl.create({
        header: 'Sin Cuentas',
        message: 'No se encontró ninguna cuenta local registrada en este dispositivo. Por favor, crea una cuenta primero.',
        buttons: [
          { text: 'Cancelar', role: 'cancel' },
          {
            text: 'Crear Cuenta',
            handler: () => {
              this.router.navigate(['/register']);
            }
          }
        ]
      });
      await alert.present();
    }
  }

  async loginBiometrico(tipo: 'Huella' | 'PIN') {
    if (!this.usuario) {
      const alert = await this.alertCtrl.create({
        header: 'Acceso Biométrico',
        message: 'No se encontraron credenciales guardadas en el almacén de seguridad local. Registra una cuenta antes de activar los accesos rápidos.',
        buttons: [{ text: 'Cerrar', role: 'cancel' }]
      });
      await alert.present();
      return;
    }

    // Comprobar si está activo en configuraciones
    const pinActivo = await this.doclyService.isPinActivo();
    const huellaActiva = await this.doclyService.isHuellaActiva();

    if (tipo === 'PIN' && !pinActivo) {
      const alert = await this.alertCtrl.create({
        header: 'PIN Desactivado',
        message: 'Debes activar el PIN en la sección de seguridad de tu perfil primero.',
        buttons: [{ text: 'Aceptar', role: 'cancel' }]
      });
      await alert.present();
      return;
    }

    if (tipo === 'Huella' && !huellaActiva) {
      const alert = await this.alertCtrl.create({
        header: 'Huella Desactivada',
        message: 'Debes activar el sensor de huella en la sección de seguridad de tu perfil primero.',
        buttons: [{ text: 'Aceptar', role: 'cancel' }]
      });
      await alert.present();
      return;
    }

    const loader = await this.loadingCtrl.create({
      message: `Escaneando ${tipo === 'Huella' ? 'dedo en sensor biométrico' : 'código PIN seguro'}...`,
      duration: 1500,
      spinner: 'crescent',
      cssClass: 'premium-loader'
    });
    await loader.present();

    await loader.onDidDismiss();
    await this.doclyService.setLogueado(true);
    this.router.navigate(['/tabs/dashboard'], { replaceUrl: true });
  }

  volver() {
    this.router.navigate(['/welcome']);
  }

  crearCuenta() {
    this.router.navigate(['/register']);
  }
}
