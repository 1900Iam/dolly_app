import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService, Usuario, Documento, EstadoDoc } from '../../services/docly.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false
})
export class DashboardPage implements OnInit {
  usuario: Usuario = { nombre: 'Usuario', email: '', fechaRegistro: 0 };
  docs: Documento[] = [];
  recientes: Documento[] = [];
  alertasCriticas: Documento[] = [];

  busqueda = '';
  totalDocs = 0;
  personalesDocs = 0;
  academicosDocs = 0;
  proximosDocs = 0;

  constructor(private router: Router, private doclyService: DoclyService) {}

  ngOnInit() {}

  async ionViewWillEnter() {
    const usr = await this.doclyService.cargarUsuario();
    if (usr) {
      this.usuario = usr;
    } else {
      this.router.navigate(['/welcome'], { replaceUrl: true });
      return;
    }

    this.docs = await this.doclyService.cargarDocs();
    this.actualizarEstadisticas();
  }

  actualizarEstadisticas() {
    // Filtrar documentos
    const filtrados = this.busqueda.trim()
      ? this.docs.filter(d => d.nombre.toLowerCase().includes(this.busqueda.toLowerCase()))
      : this.docs;

    this.totalDocs = this.docs.length;
    this.personalesDocs = this.docs.filter(d => ['documentos personales', 'personales', 'identidad', 'médicos', 'medicos', 'otros'].includes(d.categoria.toLowerCase())).length;
    this.academicosDocs = this.docs.filter(d => ['académicos', 'academicos', 'certificados', 'diplomas'].includes(d.categoria.toLowerCase())).length;
    this.proximosDocs = this.docs.filter(d => this.doclyService.getEstadoDocumento(d) === 'PROXIMO').length;

    // Recientes
    this.recientes = [...filtrados]
      .sort((a, b) => b.fechaCreacion - a.fechaCreacion)
      .slice(0, 5);

    // Alertas críticas (próximo o vencido)
    this.alertasCriticas = this.docs
      .filter(d => {
        const est = this.doclyService.getEstadoDocumento(d);
        return est === 'PROXIMO' || est === 'VENCIDO';
      })
      .slice(0, 2);
  }

  onBuscarChange() {
    this.actualizarEstadisticas();
  }

  limpiarBusqueda() {
    this.busqueda = '';
    this.actualizarEstadisticas();
  }

  getInicial(nombre: string): string {
    return nombre ? nombre.charAt(0).toUpperCase() : 'U';
  }

  getPrimerNombre(nombre: string): string {
    return nombre ? nombre.split(' ')[0] : '';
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

  getRelTiempo(timestamp: number): string {
    const ahora = Date.now();
    const diff = ahora - timestamp;
    const diffMin = Math.floor(diff / (1000 * 60));
    const diffHoras = Math.floor(diff / (1000 * 60 * 60));
    const diffDias = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (diffMin < 60) {
      return 'Actualizado hace minutos';
    } else if (diffHoras < 24) {
      return `Actualizado hace ${diffHoras} horas`;
    } else if (diffDias === 1) {
      return 'Actualizado ayer';
    } else if (diffDias < 30) {
      return `Añadido hace ${diffDias} días`;
    } else {
      const fecha = new Date(timestamp);
      return fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
    }
  }

  getAlertaInfo(d: Documento) {
    const estado = this.doclyService.getEstadoDocumento(d);
    if (estado === 'VENCIDO') {
      const dias = d.fechaVencimiento ? Math.floor((Date.now() - d.fechaVencimiento) / (1000 * 60 * 60 * 24)) : 0;
      return {
        titulo: 'Documento vencido',
        desc: `${d.nombre} venció hace ${dias} días.`,
        color: 'danger',
        icon: 'alert-circle',
        bg: '#FEE2E2',
        fg: '#EF4444'
      };
    } else {
      const dias = d.fechaVencimiento ? Math.floor((d.fechaVencimiento - Date.now()) / (1000 * 60 * 60 * 24)) : 0;
      return {
        titulo: 'Vencimiento próximo',
        desc: `${d.nombre} expira en ${dias} días. Considera renovarlo pronto.`,
        color: 'warning',
        icon: 'warning-outline',
        bg: '#FEF3C7',
        fg: '#F59E0B'
      };
    }
  }

  // Navegación
  accesoRapido(destino: string) {
    if (destino === 'agregar' || destino === 'escanear') {
      this.router.navigate(['/add-document']);
    } else if (destino === 'categorias') {
      this.router.navigate(['/tabs/categories']);
    } else if (destino === 'alertas') {
      this.router.navigate(['/alerts']);
    } else if (destino === 'buscar') {
      this.router.navigate(['/tabs/search']);
    }
  }

  abrirDoc(doc: Documento) {
    this.router.navigate([`/document-detail/${doc.id}`]);
  }
}
