import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DoclyService, Documento } from '../../services/docly.service';

@Component({
  selector: 'app-search',
  templateUrl: './search.page.html',
  styleUrls: ['./search.page.scss'],
  standalone: false
})
export class SearchPage implements OnInit {
  docs: Documento[] = [];
  filtrados: Documento[] = [];

  busqueda = '';
  categoriaSeleccionada = 'Todos';

  categorias = [
    'Todos',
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
    private route: ActivatedRoute,
    private router: Router,
    private doclyService: DoclyService
  ) {}

  ngOnInit() {
    // Escuchar parámetros de consulta (queryParams) por si viene filtrado de la pantalla de Categorías
    this.route.queryParams.subscribe(params => {
      if (params['categoria']) {
        this.categoriaSeleccionada = params['categoria'];
      } else {
        this.categoriaSeleccionada = 'Todos';
      }
      this.filtrarDocumentos();
    });
  }

  async ionViewWillEnter() {
    this.docs = await this.doclyService.cargarDocs();
    this.filtrarDocumentos();
  }

  filtrarDocumentos() {
    let temp = this.docs;

    // Filtro por Categoría
    if (this.categoriaSeleccionada !== 'Todos') {
      temp = temp.filter(d => d.categoria.toLowerCase() === this.categoriaSeleccionada.toLowerCase());
    }

    // Filtro por Búsqueda (nombre, etiquetas o nota)
    if (this.busqueda.trim()) {
      const q = this.busqueda.toLowerCase().trim();
      temp = temp.filter(d => 
        d.nombre.toLowerCase().includes(q) ||
        d.nota.toLowerCase().includes(q) ||
        d.etiqueta.toLowerCase().includes(q)
      );
    }

    this.filtrados = temp.sort((a, b) => b.fechaCreacion - a.fechaCreacion);
  }

  seleccionarCategoria(cat: string) {
    this.categoriaSeleccionada = cat;
    this.filtrarDocumentos();
  }

  onBuscarChange() {
    this.filtrarDocumentos();
  }

  limpiarBusqueda() {
    this.busqueda = '';
    this.filtrarDocumentos();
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
      return 'Hace minutos';
    } else if (diffHoras < 24) {
      return `Hace ${diffHoras} horas`;
    } else if (diffDias === 1) {
      return 'Ayer';
    } else if (diffDias < 30) {
      return `Hace ${diffDias} días`;
    } else {
      const fecha = new Date(timestamp);
      return fecha.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
    }
  }

  abrirDoc(doc: Documento) {
    this.router.navigate([`/document-detail/${doc.id}`]);
  }
}
