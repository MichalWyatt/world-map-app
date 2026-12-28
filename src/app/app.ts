import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { WorldBankService } from './world-bank';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  selectedCountry: any = null;
  selectedCountryCode: string = '';

  constructor(private worldBankService: WorldBankService) { }

  onSvgClick(event: MouseEvent) {
    let target = event.target as Element | null;

    // Stronger traversal to find the path
    while (target && target.tagName.toLowerCase() !== 'path') {
      if (target.tagName.toLowerCase() === 'svg') break;
      target = target.parentElement;
    }

    const countryCode = target?.getAttribute('id');

    if (countryCode) {
      const upperCode = countryCode.toUpperCase();
      this.selectedCountryCode = upperCode;
      this.loadCountryData(upperCode);

      // Prevent event bubbling that can cause double-click behavior
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  }

  loadCountryData(code: string) {
    this.worldBankService.getCountryInfo(code).subscribe({
      next: (data) => {
        if (data && data[1] && data[1][0]) {
          const c = data[1][0];
          this.selectedCountry = {
            name: c.name,
            capital: c.capitalCity,
            region: c.region?.value,
            incomeLevel: c.incomeLevel?.value,
            latitude: c.latitude,
            longitude: c.longitude
          };
        }
      },
      error: (err) => console.error('API Error:', err)
    });
  }

  clearSelection() {
    this.selectedCountry = null;
    this.selectedCountryCode = '';
  }
}