import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService, Documento } from '../../services/docly.service';

interface CategoriaCard {
  nombre: string;
  icono: string;
  color: string;
  count: number;
  porcentaje: number;
}

@Component({
  selector: 'app-categories',
  templateUrl: './categories.page.html',
  styleUrls: ['./categories.page.scss'],
  standalone: false
})
export class CategoriesPage implements OnInit {
  docs: Documento[] = [];
  categorias: CategoriaCard[] = [];
  totalDocs = 0;

  constructor(private router: Router, private doclyService: DoclyService) {}

  ngOnInit() {}

  async ionViewWillEnter() {
    this.docs = await this.doclyService.cargarDocs();
    this.totalDocs = this.docs.length;
    this.calcularCategorias();
  }

  calcularCategorias() {
    const listaCat = [
      { nombre: 'Documentos personales', color: '#4F46E5', icono: 'card-outline' },
      { nombre: 'Certificados', color: '#10B981', icono: 'ribbon-outline' },
      { nombre: 'Contratos', color: '#3B82F6', icono: 'document-text-outline' },
      { nombre: 'Recibos', color: '#F97316', icono: 'receipt-outline' },
      { nombre: 'Diplomas', color: '#F59E0B', icono: 'trophy-outline' },
      { nombre: 'Académicos', color: '#8B5CF6', icono: 'school-outline' },
      { nombre: 'Laborales', color: '#EC4899', icono: 'briefcase-outline' },
      { nombre: 'Médicos', color: '#EF4444', icono: 'medical-outline' },
      { nombre: 'Otros', color: '#64748B', icono: 'folder-outline' }
    ];

    this.categorias = listaCat.map(cat => {
      const count = this.docs.filter(d => d.categoria.toLowerCase() === cat.nombre.toLowerCase()).length;
      const porcentaje = this.totalDocs > 0 ? (count / this.totalDocs) : 0;
      return {
        ...cat,
        count,
        porcentaje
      };
    });
  }

  abrirCategoria(cat: string) {
    // Redirige al buscador y le pasa la categoria elegida como parametro de busqueda/filtro
    this.router.navigate(['/tabs/search'], { queryParams: { categoria: cat } });
  }

  organizarManualmente() {
    this.router.navigate(['/organize']);
  }
}
