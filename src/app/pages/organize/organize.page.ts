import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService, Documento } from '../../services/docly.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-organize',
  templateUrl: './organize.page.html',
  styleUrls: ['./organize.page.scss'],
  standalone: false
})
export class OrganizePage implements OnInit {
  docsDraft: Documento[] = [];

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
  ) {}

  async ngOnInit() {
    const originalDocs = await this.doclyService.cargarDocs();
    // Clonamos la lista de documentos para poder modificarlos en borrador
    this.docsDraft = originalDocs.map(d => ({ ...d }));
  }

  getIconoCategoria(cat: string): string {
    const c = cat.toLowerCase();
    if (c.includes('personal') || c.includes('identidad')) return 'card-outline';
    if (c.includes('certificado')) return 'ribbon-outline';
    if (c.includes('contrato')) return 'document-text-outline';
    if (c.includes('recibo')) return 'receipt-outline';
    if (c.includes('diploma')) return 'trophy-outline';
    if (c.includes('academic') || c.includes('acadé')) return 'school-outline';
    if (c.includes('laboral')) return 'briefcase-outline';
    if (c.includes('medic') || c.includes('médic')) return 'medical-outline';
    return 'folder-outline';
  }

  async guardarTodo() {
    await this.doclyService.guardarDocs(this.docsDraft);
    
    const toast = await this.toastCtrl.create({
      message: 'Categorías actualizadas correctamente.',
      duration: 2000,
      color: 'success'
    });
    await toast.present();

    this.router.navigate(['/tabs/categories']);
  }

  volver() {
    this.router.navigate(['/tabs/categories']);
  }
}
