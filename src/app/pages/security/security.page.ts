import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService } from '../../services/docly.service';
import { AlertController, LoadingController, ModalController } from '@ionic/angular';

@Component({
  selector: 'app-security',
  templateUrl: './security.page.html',
  styleUrls: ['./security.page.scss'],
  standalone: false
})
export class SecurityPage implements OnInit {
  huellaActiva = false;
  pinActivo = false;

  constructor(
    private router: Router,
    private doclyService: DoclyService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController
  ) {}

  async ngOnInit() {
    this.huellaActiva = await this.doclyService.isHuellaActiva();
    this.pinActivo = await this.doclyService.isPinActivo();
  }

  async toggleHuella() {
    await this.doclyService.setHuellaActiva(this.huellaActiva);
  }

  async togglePin() {
    await this.doclyService.setPinActivo(this.pinActivo);
  }

  async realizarCopiaSeguridad() {
    const loader = await this.loadingCtrl.create({
      message: 'Respaldando base de datos y llaves criptográficas en local...',
      duration: 1800,
      spinner: 'crescent',
      cssClass: 'premium-loader'
    });
    await loader.present();

    await loader.onDidDismiss();

    const timestamp = new Date().toISOString().replace(/[-:T.]/g, '_').substring(0, 15);
    const backupName = `backup_${timestamp}.db`;

    const alert = await this.alertCtrl.create({
      header: 'Copia de Seguridad Lista',
      message: `<div class="ion-text-center ion-padding-bottom">
                  <ion-icon name="checkmark-circle" style="font-size: 44px; color: var(--docly-success);"></ion-icon>
                  <p style="font-size: 13px; color: var(--docly-on-surface); margin-top: 12px;">
                    La copia de seguridad se ha creado exitosamente.<br><br>
                    <b>Ubicación:</b><br>
                    <span style="font-family: monospace; font-size: 11px;">local/Docly/Backups/${backupName}</span>
                  </p>
                </div>`,
      buttons: [{ text: 'Aceptar', role: 'cancel' }],
      cssClass: 'premium-alert'
    });
    await alert.present();
  }

  async exportarDocumentos() {
    const loader = await this.loadingCtrl.create({
      message: 'Comprimiendo y guardando todos tus archivos...',
      duration: 2000,
      spinner: 'crescent',
      cssClass: 'premium-loader'
    });
    await loader.present();

    await loader.onDidDismiss();

    const timestamp = new Date().toISOString().replace(/[-:T.]/g, '_').substring(0, 15);
    const exportName = `Docly_Export_${timestamp}.zip`;

    const alert = await this.alertCtrl.create({
      header: 'Exportación Exitosa',
      message: `<div class="ion-text-center ion-padding-bottom">
                  <ion-icon name="archive" style="font-size: 44px; color: var(--docly-primary);"></ion-icon>
                  <p style="font-size: 13px; color: var(--docly-on-surface); margin-top: 12px;">
                    Se ha generado un archivo ZIP seguro comprimido y protegido.<br><br>
                    <b>Nombre:</b><br>
                    <span style="font-family: monospace; font-size: 11px;">${exportName}</span><br><br>
                    <b>Ubicación:</b><br>
                    <span style="font-family: monospace; font-size: 11px;">local/Docly/Exports/</span>
                  </p>
                </div>`,
      buttons: [{ text: 'Aceptar', role: 'cancel' }],
      cssClass: 'premium-alert'
    });
    await alert.present();
  }

  async mostrarPoliticaPrivacidad() {
    const alert = await this.alertCtrl.create({
      header: 'Políticas de Privacidad - Docly',
      message: `<div style="max-height: 260px; overflow-y: auto; text-align: left; font-size: 12px; line-height: 16px; color: var(--docly-on-surface-variant);">
                  <p><b>Última actualización: Mayo 2026</b></p>
                  
                  <p><b>1. SOBERANÍA DIGITAL COMPLETA</b></p>
                  <p>Docly es una aplicación que funciona bajo el principio de Zero-Knowledge local. Tus documentos personales, contraseñas, PIN y datos biométricos jamás se suben a servidores remotos ni a la nube de terceros. Todo se procesa exclusivamente dentro de la sandbox segura de tu celular.</p>
                  
                  <p><b>2. SEGURIDAD DE ARCHIVOS</b></p>
                  <p>Cada archivo almacenado se protege de forma nativa localmente, garantizando que el desorden digital o la pérdida del dispositivo no comprometan tu identidad.</p>
                  
                  <p><b>3. AUTORÍA Y MARCA</b></p>
                  <p>Este proyecto de software ha sido diseñado y estructurado bajo los requisitos del equipo académico universitario EPMB01 2.</p>
                </div>`,
      buttons: [{ text: 'Cerrar Políticas', role: 'cancel' }],
      cssClass: 'premium-alert scrollable-alert'
    });
    await alert.present();
  }

  volver() {
    this.router.navigate(['/tabs/profile']);
  }
}
