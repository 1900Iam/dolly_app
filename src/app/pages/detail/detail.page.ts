import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DoclyService, Documento, EstadoDoc } from '../../services/docly.service';
import { AlertController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.page.html',
  styleUrls: ['./detail.page.scss'],
  standalone: false
})
export class DetailPage implements OnInit {
  docId!: number;
  doc: Documento | null = null;
  estado: EstadoDoc = 'SIN_VENCIMIENTO';

  // Form edit fields
  nombre = '';
  categoria = '';
  tipoArchivo = '';
  etiqueta = '';
  nota = '';
  importante = false;

  sinVencimiento = true;
  fechaVencimiento: string | null = null; // ISO format YYYY-MM-DD
  vencimientoMills: number | null = null;

  categorias = [
    'Documentos personales',
    'Certificados',
    'Contratos',
    'Recibos',
    'Diplomas',
    'Académicos',
    'Laborales',
    'Médicos',
    'Otros'
  ];

  tipos = ['PDF', 'Imagen', 'Word', 'Excel', 'Otro'];
  etiquetas = ['Trabajo', 'Estudios', 'Legal', 'Finanzas', 'Salud', 'Personal'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private doclyService: DoclyService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  async ngOnInit() {
    this.route.paramMap.subscribe(async params => {
      const idStr = params.get('id');
      if (idStr) {
        this.docId = parseInt(idStr, 10);
        await this.cargarDocumento();
      }
    });
  }

  async cargarDocumento() {
    const docs = await this.doclyService.cargarDocs();
    const found = docs.find(d => d.id === this.docId);

    if (found) {
      this.doc = found;
      this.estado = this.doclyService.getEstadoDocumento(found);

      // Binding edit fields
      this.nombre = found.nombre;
      this.categoria = found.categoria;
      this.tipoArchivo = found.tipoArchivo;
      this.etiqueta = found.etiqueta;
      this.nota = found.nota;
      this.importante = found.importante;

      this.sinVencimiento = !found.fechaVencimiento;
      if (found.fechaVencimiento) {
        this.vencimientoMills = found.fechaVencimiento;
        const dateObj = new Date(found.fechaVencimiento);
        this.fechaVencimiento = dateObj.toISOString().split('T')[0];
      } else {
        this.vencimientoMills = null;
        this.fechaVencimiento = null;
      }
    } else {
      this.router.navigate(['/tabs/dashboard'], { replaceUrl: true });
    }
  }

  getEstadoBadgeInfo() {
    switch (this.estado) {
      case 'VIGENTE':
        return { lbl: 'Vigente', color: 'success', icon: 'checkmark-circle', bg: 'var(--docly-success-light)', fg: 'var(--docly-success-text)' };
      case 'PROXIMO':
        return { lbl: 'Próximo', color: 'warning', icon: 'warning', bg: 'var(--docly-warn-light)', fg: 'var(--docly-warn-text)' };
      case 'VENCIDO':
        return { lbl: 'Vencido', color: 'danger', icon: 'alert-circle', bg: 'var(--docly-error-light)', fg: 'var(--docly-error-text)' };
      default:
        return { lbl: 'Sin venc.', color: 'medium', icon: 'information-circle', bg: 'var(--docly-outline-light)', fg: 'var(--docly-on-surface-variant)' };
    }
  }

  onFechaVencimientoChange(event: any) {
    const val = event.detail.value;
    if (val) {
      this.fechaVencimiento = val.split('T')[0];
      this.vencimientoMills = new Date(val).getTime();
    }
  }

  toggleSinVencimiento() {
    if (this.sinVencimiento) {
      this.fechaVencimiento = null;
      this.vencimientoMills = null;
    }
  }

  async guardarCambios() {
    if (!this.nombre.trim() || !this.doc) return;

    const docActualizado: Documento = {
      ...this.doc,
      nombre: this.nombre.trim(),
      categoria: this.categoria,
      tipoArchivo: this.tipoArchivo,
      etiqueta: this.etiqueta,
      nota: this.nota.trim(),
      importante: this.importante,
      fechaVencimiento: this.sinVencimiento ? null : this.vencimientoMills
    };

    const docs = await this.doclyService.cargarDocs();
    const index = docs.findIndex(d => d.id === this.docId);
    if (index !== -1) {
      docs[index] = docActualizado;
      await this.doclyService.guardarDocs(docs);
      this.doc = docActualizado;
      this.estado = this.doclyService.getEstadoDocumento(docActualizado);

      const toast = await this.toastCtrl.create({
        message: '¡Documento actualizado exitosamente!',
        duration: 2000,
        color: 'success'
      });
      await toast.present();
    }
  }

  async eliminarDocumento() {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar Documento',
      message: '¿Estás seguro de que deseas eliminar este documento de tu bóveda local de forma permanente?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          cssClass: 'alert-btn-danger',
          handler: async () => {
            const docs = await this.doclyService.cargarDocs();
            const filtrados = docs.filter(d => d.id !== this.docId);
            await this.doclyService.guardarDocs(filtrados);

            const toast = await this.toastCtrl.create({
              message: 'Documento eliminado de la bóveda.',
              duration: 2000,
              color: 'dark'
            });
            await toast.present();

            this.router.navigate(['/tabs/dashboard']);
          }
        }
      ]
    });
    await alert.present();
  }

  volver() {
    this.router.navigate(['/tabs/dashboard']);
  }
}
