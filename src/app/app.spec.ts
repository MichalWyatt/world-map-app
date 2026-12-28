import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AppComponent } from './app';

describe('AppComponent', () => {
  let http: HttpTestingController;
  let component: AppComponent;

  const countryResponse = (name: string) => [
    { page: 1 },
    [
      {
        name,
        capitalCity: 'Capital',
        region: { value: 'Region' },
        incomeLevel: { value: 'High income' },
        latitude: '1',
        longitude: '2',
      },
    ],
  ];

  const request = (code: string) =>
    http.expectOne(`https://api.worldbank.org/v2/country/${code}?format=json`);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    http
      .expectOne('assets/map-image.svg')
      .flush(
        '<svg xmlns="http://www.w3.org/2000/svg"><path id="us" name="United States" d="M0 0L1 1Z"/></svg>',
      );
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('creates the app and loads the map', () => {
    expect(component).toBeTruthy();
    expect(component.countries().length).toBe(1);
  });

  it('shows the selected country and clears the selection', () => {
    component.selectCountry('us');
    expect(component.loading()).toBe(true);
    request('US').flush(countryResponse('United States'));
    expect(component.selectedCountry()?.name).toBe('United States');
    component.clearSelection();
    expect(component.selectedCountry()).toBeNull();
  });

  it('shows a message when the World Bank has no data', () => {
    component.selectCountry('us');
    request('US').flush(countryResponse('United States'));
    component.selectCountry('tw');
    request('TW').flush([{ message: [{ id: '120', key: 'Invalid value' }] }]);
    expect(component.selectedCountry()).toBeNull();
    expect(component.errorMessage()).toContain('does not provide');
  });

  it('shows a message when a request fails', () => {
    component.selectCountry('us');
    request('US').error(new ProgressEvent('error'));
    expect(component.loading()).toBe(false);
    expect(component.errorMessage()).toContain('Could not load');
  });

  it('cancels an earlier request when another country is selected', () => {
    component.selectCountry('fr');
    const earlier = request('FR');
    component.selectCountry('ca');
    expect(earlier.cancelled).toBe(true);
    request('CA').flush(countryResponse('Canada'));
    expect(component.selectedCountry()?.name).toBe('Canada');
  });
});
