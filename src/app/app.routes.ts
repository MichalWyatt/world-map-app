import { Routes } from '@angular/router';
import { AppComponent as App } from './app';

export const routes: Routes = [
    { path: '', redirectTo: '/map', pathMatch: 'full' },
    { path: 'map', component: App },
    { path: '**', redirectTo: '/map' }
];