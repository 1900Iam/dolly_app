import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: false
})
export class TabsPage implements OnInit {
  selectedTab = 'dashboard';

  constructor(private router: Router) {}

  ngOnInit() {}

  tabChanged(event: any) {
    this.selectedTab = event.tab;
  }

  agregar() {
    this.router.navigate(['/add-document']);
  }
}
