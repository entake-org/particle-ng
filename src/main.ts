import {enableProdMode, importProvidersFrom, provideZonelessChangeDetection} from '@angular/core';

import {environment} from './environments/environment';
import {AppComponent} from './app/app.component';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {bootstrapApplication, BrowserModule} from '@angular/platform-browser';

import {provideRouter, Routes} from '@angular/router';
import {ParticleIconsModule} from './app/shared/modules/icons/particle-icons.module';

const routes: Routes = [
  {path: '', loadComponent: () => import('./app/home.component').then(m => m.HomeComponent)}
];

if (environment.production) {
  enableProdMode();
}

bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    importProvidersFrom(BrowserModule, FormsModule, ReactiveFormsModule, ParticleIconsModule),
    provideRouter(routes)
  ]
}).catch(err => console.log(err));
