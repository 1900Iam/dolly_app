import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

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

const routes: Routes = [
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full'
  },
  {
    path: 'welcome',
    component: WelcomePage
  },
  {
    path: 'login',
    component: LoginPage
  },
  {
    path: 'register',
    component: RegisterPage
  },
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'dashboard',
        component: DashboardPage
      },
      {
        path: 'categories',
        component: CategoriesPage
      },
      {
        path: 'search',
        component: SearchPage
      },
      {
        path: 'profile',
        component: ProfilePage
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'add-document',
    component: AddDocumentPage
  },
  {
    path: 'categorize',
    component: CategorizePage
  },
  {
    path: 'document-detail/:id',
    component: DetailPage
  },
  {
    path: 'alerts',
    component: AlertsPage
  },
  {
    path: 'security',
    component: SecurityPage
  },
  {
    path: 'organize',
    component: OrganizePage
  },
  {
    path: '**',
    redirectTo: 'welcome'
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
