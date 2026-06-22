import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';

// --- PAGES IMPORTS ---
import { WelcomePage } from './pages/welcome/welcome.page';
import { LoginPage } from './pages/login/login.page';
import { RegisterPage } from './pages/register/register.page';
import { TabsPage } from './pages/tabs/tabs.page';
import { DashboardPage } from './pages/dashboard/dashboard.page';
import { CategoriesPage } from './pages/categories/categories.page';
import { SearchPage } from './pages/search/search.page';
import { ProfilePage } from './pages/profile/profile.page';
import { AddDocumentPage } from './pages/add-document/add-document.page';
import { CategorizePage } from './pages/categorize/categorize.page';
import { DetailPage } from './pages/detail/detail.page';
import { AlertsPage } from './pages/alerts/alerts.page';
import { SecurityPage } from './pages/security/security.page';
import { OrganizePage } from './pages/organize/organize.page';

@NgModule({
  declarations: [
    AppComponent,
    WelcomePage,
    LoginPage,
    RegisterPage,
    TabsPage,
    DashboardPage,
    CategoriesPage,
    SearchPage,
    ProfilePage,
    AddDocumentPage,
    CategorizePage,
    DetailPage,
    AlertsPage,
    SecurityPage,
    OrganizePage
  ],
  imports: [
    BrowserModule,
    IonicModule.forRoot(),
    AppRoutingModule,
    FormsModule
  ],
  providers: [{ provide: RouteReuseStrategy, useClass: IonicRouteStrategy }],
  bootstrap: [AppComponent],
})
export class AppModule {}
