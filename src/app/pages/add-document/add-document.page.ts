import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService, Documento } from '../../services/docly.service';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { LoadingController, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-add-document',
  templateUrl: './add-document.page.html',
  styleUrls: ['./add-document.page.scss'],
  standalone: false
})
export class AddDocumentPage implements OnInit {
  nombre = '';
  categoria = 'Selecciona categoría';
  nota = '';
  tipoArchivo = 'PDF';
  importante = false;
  etiqueta = 'Personal';

  sinVencimiento = true;
  fechaVencimiento: string | null = null; // ISO String format YYYY-MM-DD
  vencimientoMills: number | null = null;

  finalImageUri: string | null = null; // Base64 data Url or temporary file path
  analizando = false;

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
    private router: Router,
    private doclyService: DoclyService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {}

  async tomarFoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 75,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });

      if (image && image.dataUrl) {
        this.finalImageUri = image.dataUrl;
        this.tipoArchivo = 'Imagen';
        await this.analizarDocumentoConIA('foto_escaneada.jpg', image.dataUrl);
      }
    } catch (e) {
      console.warn('Cámara cancelada o no disponible', e);
    }
  }

  async abrirArchivos() {
    try {
      // Simulación de selector de archivos nativos o galería
      const image = await Camera.getPhoto({
        quality: 75,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos
      });

      if (image && image.dataUrl) {
        this.finalImageUri = image.dataUrl;
        this.tipoArchivo = 'Imagen';
        await this.analizarDocumentoConIA('documento_galeria.jpg', image.dataUrl);
      }
    } catch (e) {
      console.warn('Galería cancelada', e);
    }
  }

  async escanearDocumento() {
    // Escaneo utiliza la cámara también con un loader adicional simulando recorte
    const loader = await this.loadingCtrl.create({
      message: 'Iniciando escáner de bordes Docly...',
      duration: 1000,
      spinner: 'lines-sharp'
    });
    await loader.present();

    await loader.onDidDismiss();
    await this.tomarFoto();
  }

  async analizarDocumentoConIA(nombreOriginal: string, base64Data: string) {
    this.analizando = true;
    const loader = await this.loadingCtrl.create({
      message: 'Escaneando documento físico con IA Docly...',
      spinner: 'crescent',
      cssClass: 'premium-loader'
    });
    await loader.present();

    try {
      // Usar servicio para invocar OpenAI o heurística local en 2.5s
      const result = await Promise.all([
        this.doclyService.analizarDocumentoConIA(nombreOriginal, base64Data),
        new Promise(resolve => setTimeout(resolve, 2500)) // delay para la animación de wow!
      ]).then(results => results[0]);

      if (result) {
        this.nombre = result.nombre;
        this.categoria = result.categoria;
        this.tipoArchivo = result.tipoArchivo;
        this.etiqueta = result.etiqueta;
        this.nota = result.nota;

        const toast = await this.toastCtrl.create({
          message: 'Documento procesado con IA local de forma segura.',
          duration: 2000,
          color: 'success'
        });
        await toast.present();
      }
    } catch (e) {
      const toast = await this.toastCtrl.create({
        message: 'Error procesando con IA. Completa los datos manualmente.',
        duration: 2500,
        color: 'warning'
      });
      await toast.present();
    } finally {
      this.analizando = false;
      await loader.dismiss();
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

  cancelar() {
    this.router.navigate(['/tabs/dashboard']);
  }

  continuar() {
    if (!this.nombre.trim() || this.categoria === 'Selecciona categoría') {
      return;
    }

    const docDraft: Documento = {
      id: 0, // se incrementa al confirmar
      nombre: this.nombre.trim(),
      categoria: this.categoria,
      fechaAlmacenamiento: Date.now(),
      fechaVencimiento: this.sinVencimiento ? null : this.vencimientoMills,
      nota: this.nota.trim(),
      tipoArchivo: this.tipoArchivo,
      importante: this.importante,
      etiqueta: this.etiqueta,
      fechaCreacion: Date.now(),
      uriLocal: this.finalImageUri
    };

    // Almacenar temporalmente en la navegación e ir a categorización inteligente para confirmar
    // En Angular, podemos pasar estados a la ruta
    this.router.navigate(['/categorize'], { state: { documento: docDraft } });
  }
}
