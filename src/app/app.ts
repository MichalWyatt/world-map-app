import { Component, DestroyRef, OnInit, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { Subscription, timeout } from 'rxjs';
import { WorldBankService } from './world-bank';

interface MapCountry {
  id: string;
  name: string;
  d: string;
}

interface CountryInfo {
  name: string;
  capital: string;
  region: string;
  incomeLevel: string;
  latitude: string;
  longitude: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class AppComponent implements OnInit {
  private readonly worldBankService = inject(WorldBankService);
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private countryRequest?: Subscription;

  readonly countries = signal<MapCountry[]>([]);
  readonly mapError = signal('');
  readonly selectedCountry = signal<CountryInfo | null>(null);
  readonly selectedCountryCode = signal('');
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.http
      .get('assets/map-image.svg', { responseType: 'text' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (text) => {
          const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
          const countries = Array.from(doc.getElementsByTagName('path'))
            .map((path) => ({
              id: path.getAttribute('id') ?? '',
              name: (path.getAttribute('name') ?? '').replace(/\s+/g, ' ').trim(),
              d: path.getAttribute('d') ?? '',
            }))
            .filter((country) => country.id && country.d);

          if (countries.length === 0) {
            this.mapError.set('The world map could not be loaded. Please reload the page.');
          } else {
            this.countries.set(countries);
          }
        },
        error: () => {
          this.mapError.set('The world map could not be loaded. Please reload the page.');
        },
      });

    this.destroyRef.onDestroy(() => this.countryRequest?.unsubscribe());
  }

  onSvgClick(event: MouseEvent): void {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const path = target.closest('path');
    const countryCode = path?.getAttribute('id');
    if (!countryCode) return;

    this.selectCountry(countryCode);
    event.stopImmediatePropagation();
    event.preventDefault();
  }

  onCountryKeydown(event: KeyboardEvent, country: MapCountry): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.selectCountry(country.id);
    }
  }

  selectCountry(code: string): void {
    const upperCode = code.toUpperCase();
    this.selectedCountryCode.set(upperCode);
    this.loadCountryData(upperCode);
  }

  loadCountryData(code: string): void {
    this.countryRequest?.unsubscribe();
    this.selectedCountry.set(null);
    this.errorMessage.set('');
    this.loading.set(true);

    const countryName =
      this.countries().find((country) => country.id.toUpperCase() === code)?.name || code;
    const unavailable =
      'The World Bank does not provide country information for ' + countryName + '.';

    this.countryRequest = this.worldBankService
      .getCountryInfo(code)
      .pipe(timeout(15000))
      .subscribe({
        next: (data) => {
          this.loading.set(false);
          const c = Array.isArray(data) && Array.isArray(data[1]) ? data[1][0] : null;
          if (c) {
            this.selectedCountry.set({
              name: c.name,
              capital: c.capitalCity,
              region: c.region?.value,
              incomeLevel: c.incomeLevel?.value,
              latitude: c.latitude,
              longitude: c.longitude,
            });
          } else {
            this.errorMessage.set(unavailable);
          }
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set(
            'Could not load information for ' +
              countryName +
              '. Check your internet connection and click the country to try again.',
          );
        },
      });
  }

  clearSelection(): void {
    this.countryRequest?.unsubscribe();
    this.selectedCountry.set(null);
    this.selectedCountryCode.set('');
    this.loading.set(false);
    this.errorMessage.set('');
  }
}

export { AppComponent as App };
