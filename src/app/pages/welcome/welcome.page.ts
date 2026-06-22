import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoclyService } from '../../services/docly.service';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.scss'],
  standalone: false
})
export class WelcomePage implements OnInit {
  constructor(private router: Router, private doclyService: DoclyService) {}

  async ngOnInit() {
    // Si ya está logueado, ir directo al dashboard
    const isLogueado = await this.doclyService.isLogueado();
    const usuario = await this.doclyService.cargarUsuario();
    if (isLogueado && usuario) {
      this.router.navigate(['/tabs/dashboard'], { replaceUrl: true });
    } else if (usuario) {
      this.router.navigate(['/login'], { replaceUrl: true });
    }
  }

  comenzar() {
    this.router.navigate(['/register']);
  }

  iniciarSesion() {
    this.router.navigate(['/login']);
  }
}
