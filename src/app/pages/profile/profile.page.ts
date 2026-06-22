import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService, Usuario } from '../../services/docly.service';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false
})
export class ProfilePage implements OnInit {
  usuario: Usuario = { nombre: '', email: '', fechaRegistro: 0 };
  totalDocs = 0;

  // Form edit states
  nombre = '';
  email = '';
  editando = false;

  constructor(
    private router: Router,
    private doclyService: DoclyService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {}

  async ionViewWillEnter() {
    const usr = await this.doclyService.cargarUsuario();
    if (usr) {
      this.usuario = usr;
      this.nombre = usr.nombre;
      this.email = usr.email;
    } else {
      this.router.navigate(['/welcome'], { replaceUrl: true });
      return;
    }

    const docs = await this.doclyService.cargarDocs();
    this.totalDocs = docs.length;
    this.editando = false;
  }

  getInicial(nombre: string): string {
    return nombre ? nombre.charAt(0).toUpperCase() : 'U';
  }

  getFechaFormateada(timestamp: number): string {
    if (!timestamp) return '';
    const fecha = new Date(timestamp);
    return fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  async guardarPerfil() {
    if (!this.nombre.trim() || !this.email.trim()) {
      const toast = await this.toastCtrl.create({
        message: 'Por favor completa todos los campos.',
        duration: 2000,
        color: 'danger'
      });
      await toast.present();
      return;
    }

    const usrActualizado: Usuario = {
      ...this.usuario,
      nombre: this.nombre.trim(),
      email: this.email.trim()
    };

    await this.doclyService.guardarUsuario(usrActualizado);
    this.usuario = usrActualizado;
    this.editando = false;

    const toast = await this.toastCtrl.create({
      message: 'Perfil actualizado exitosamente en local.',
      duration: 2000,
      color: 'success'
    });
    await toast.present();
  }

  cancelarEdicion() {
    this.nombre = this.usuario.nombre;
    this.email = this.usuario.email;
    this.editando = false;
  }

  irSeguridad() {
    this.router.navigate(['/security']);
  }

  async cerrarSesion() {
    const alert = await this.alertCtrl.create({
      header: 'Cerrar Sesión',
      message: '¿Estás seguro de que deseas cerrar sesión de forma segura en este dispositivo?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Cerrar Sesión',
          cssClass: 'alert-btn-danger',
          handler: async () => {
            await this.doclyService.setLogueado(false);
            this.router.navigate(['/login'], { replaceUrl: true });
          }
        }
      ]
    });
    await alert.present();
  }

  async borrarTodo() {
    const alert = await this.alertCtrl.create({
      header: 'Reiniciar Bóveda',
      message: '🚨 <b>¡ALERTA CRÍTICA!</b> 🚨\n\nEsta acción borrará por completo tu cuenta local y todos los documentos guardados en este dispositivo. Esta acción <b>NO</b> se puede deshacer.\n\n¿Estás completamente seguro de que deseas continuar?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'BORRAR TODO',
          cssClass: 'alert-btn-danger',
          handler: async () => {
            await this.doclyService.limpiarTodo();
            const toast = await this.toastCtrl.create({
              message: 'Bóveda local restablecida por completo.',
              duration: 2500,
              color: 'dark'
            });
            await toast.present();
            this.router.navigate(['/welcome'], { replaceUrl: true });
          }
        }
      ]
    });
    await alert.present();
  }
}
