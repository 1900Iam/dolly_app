import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService, Documento } from '../../services/docly.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-categorize',
  templateUrl: './categorize.page.html',
  styleUrls: ['./categorize.page.scss'],
  standalone: false
})
export class CategorizePage implements OnInit {
  doc: Documento | null = null;

  analizando = true;
  precision = 95;
  categoriaSugerida = '';
  etiquetasSugeridas: string[] = [];

  // Refined values
  nombreModificado = '';
  categoriaModificada = '';
  notaModificada = '';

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

  constructor(
    private router: Router,
    private doclyService: DoclyService,
    private toastCtrl: ToastController
  ) {
    const nav = this.router.getCurrentNavigation();
    if (nav && nav.extras.state && nav.extras.state['documento']) {
      this.doc = nav.extras.state['documento'];
    }
  }

  async ngOnInit() {
    if (!this.doc) {
      this.router.navigate(['/tabs/dashboard'], { replaceUrl: true });
      return;
    }

    this.nombreModificado = this.doc.nombre;
    this.categoriaModificada = this.doc.categoria;
    this.notaModificada = this.doc.nota;

    await this.ejecutarAnalisisIA();
  }

  async ejecutarAnalisisIA() {
    this.analizando = true;
    
    // Simular el retraso para ver la animación de escaneo futurista de Compose (2.5s)
    await new Promise(resolve => setTimeout(resolve, 2500));

    if (!this.doc) return;

    // Lógica inteligente de clasificación local según nombre (Heurísticas de alta precisión)
    const nameL = this.doc.nombre.toLowerCase();
    if (nameL.includes('cedula') || nameL.includes('dni') || nameL.includes('identidad') || nameL.includes('pasaporte')) {
      this.categoriaSugerida = 'Documentos personales';
      this.etiquetasSugeridas = ['Legal', 'Personal'];
      this.precision = 99;
    } else if (nameL.includes('acta') || nameL.includes('certificado')) {
      this.categoriaSugerida = 'Certificados';
      this.etiquetasSugeridas = ['Estudios', 'Legal'];
      this.precision = 97;
    } else if (nameL.includes('contrato') || nameL.includes('arriendo')) {
      this.categoriaSugerida = 'Contratos';
      this.etiquetasSugeridas = ['Legal', 'Trabajo'];
      this.precision = 98;
    } else if (nameL.includes('recibo') || nameL.includes('pago') || nameL.includes('factura')) {
      this.categoriaSugerida = 'Recibos';
      this.etiquetasSugeridas = ['Finanzas'];
      this.precision = 96;
    } else if (nameL.includes('diploma') || nameL.includes('titulo') || nameL.includes('grado')) {
      this.categoriaSugerida = 'Diplomas';
      this.etiquetasSugeridas = ['Estudios', 'Personal'];
      this.precision = 98;
    } else if (nameL.includes('tarea') || nameL.includes('universidad') || nameL.includes('colegio')) {
      this.categoriaSugerida = 'Académicos';
      this.etiquetasSugeridas = ['Estudios'];
      this.precision = 95;
    } else if (nameL.includes('medico') || nameL.includes('formula') || nameL.includes('examen') || nameL.includes('clinico')) {
      this.categoriaSugerida = 'Médicos';
      this.etiquetasSugeridas = ['Salud', 'Personal'];
      this.precision = 97;
    } else {
      this.categoriaSugerida = this.doc.categoria !== 'Selecciona categoría' ? this.doc.categoria : 'Otros';
      this.etiquetasSugeridas = ['Soberano'];
      this.precision = 92;
    }

    this.categoriaModificada = this.categoriaSugerida;
    this.analizando = false;
  }

  getConfColor(perc: number): string {
    if (perc >= 96) return 'var(--docly-success)';
    if (perc >= 90) return 'var(--docly-primary)';
    return 'var(--docly-warn)';
  }

  volver() {
    this.router.navigate(['/add-document']);
  }

  async guardarTodo() {
    if (!this.doc || !this.nombreModificado.trim()) return;

    const nextId = await this.doclyService.incrementNextId();
    const finalDoc: Documento = {
      ...this.doc,
      id: nextId,
      nombre: this.nombreModificado.trim(),
      categoria: this.categoriaModificada,
      nota: this.notaModificada.trim()
    };

    const docs = await this.doclyService.cargarDocs();
    docs.push(finalDoc);
    await this.doclyService.guardarDocs(docs);

    const toast = await this.toastCtrl.create({
      message: '¡Documento archivado en tu bóveda local de forma segura!',
      duration: 2500,
      color: 'success'
    });
    await toast.present();

    this.router.navigate(['/tabs/dashboard'], { replaceUrl: true });
  }
}
