import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService, Documento, EstadoDoc } from '../../services/docly.service';

@Component({
  selector: 'app-alerts',
  templateUrl: './alerts.page.html',
  styleUrls: ['./alerts.page.scss'],
  standalone: false
})
export class AlertsPage implements OnInit {
  alertas: Documento[] = [];

  constructor(private router: Router, private doclyService: DoclyService) {}

  ngOnInit() {}

  async ionViewWillEnter() {
    const docs = await this.doclyService.cargarDocs();
    // Filtramos solo documentos que tienen fecha de vencimiento configurada
    this.alertas = docs
      .filter(d => d.fechaVencimiento !== null)
      .sort((a, b) => {
        // Ordenamos vencidos y proximos primero, luego por fecha
        const vencA = a.fechaVencimiento!;
        const vencB = b.fechaVencimiento!;
        return vencA - vencB;
      });
  }

  getAlertaInfo(d: Documento) {
    const estado = this.doclyService.getEstadoDocumento(d);
    if (estado === 'VENCIDO') {
      const dias = Math.floor((Date.now() - d.fechaVencimiento!) / (1000 * 60 * 60 * 24));
      return {
        titulo: 'Documento vencido',
        desc: `${d.nombre} venció hace ${dias} días.`,
        icon: 'alert-circle',
        bg: '#FEE2E2',
        fg: '#EF4444',
        border: '5px solid #EF4444'
      };
    } else if (estado === 'PROXIMO') {
      const dias = Math.floor((d.fechaVencimiento! - Date.now()) / (1000 * 60 * 60 * 24));
      return {
        titulo: 'Vencimiento próximo',
        desc: `${d.nombre} expira en ${dias} días. Considera renovarlo pronto.`,
        icon: 'warning-outline',
        bg: '#FEF3C7',
        fg: '#F59E0B',
        border: '5px solid #F59E0B'
      };
    } else {
      const dias = Math.floor((d.fechaVencimiento! - Date.now()) / (1000 * 60 * 60 * 24));
      return {
        titulo: 'Documento Vigente',
        desc: `${d.nombre} expira en ${dias} días. Todo está al día.`,
        icon: 'checkmark-circle-outline',
        bg: '#D1FAE5',
        fg: '#10B981',
        border: '5px solid #10B981'
      };
    }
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

  abrirDoc(doc: Documento) {
    this.router.navigate([`/document-detail/${doc.id}`]);
  }

  volver() {
    this.router.navigate(['/tabs/dashboard']);
  }
}
