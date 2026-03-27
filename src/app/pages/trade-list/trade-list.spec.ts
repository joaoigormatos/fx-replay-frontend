import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TradeList } from './trade-list';

const API_URL = 'http://localhost:3001/trade_orders';

describe('TradeList', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TradeList],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(TradeList);
    fixture.detectChanges();

    const req = httpMock.expectOne((r) => r.url === API_URL);
    req.flush({ data: [], page: 1, offset: 10, totalPages: 0 });

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load and display paginated orders on init', async () => {
    const mockOrders = [
      { id: '1', side: 'buy', type: 'limit', amount: 1.5, price: 100000, status: 'open', pair: 'BTCUSD', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' },
      { id: '2', side: 'sell', type: 'market', amount: 2, price: 3310, status: 'executed', pair: 'ETHUSD', createdAt: '2026-01-02T00:00:00Z', updatedAt: '2026-01-02T00:00:00Z' },
    ];

    const fixture = TestBed.createComponent(TradeList);
    fixture.detectChanges();

    const req = httpMock.expectOne((r) => r.url === API_URL);
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('offset')).toBe('10');
    req.flush({ data: mockOrders, page: 1, offset: 10, totalPages: 1 });

    await fixture.whenStable();
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('table tbody tr');
    expect(rows.length).toBe(2);
  });

  it('should show a message when no orders exist', async () => {
    const fixture = TestBed.createComponent(TradeList);
    fixture.detectChanges();

    const req = httpMock.expectOne((r) => r.url === API_URL);
    req.flush({ data: [], page: 1, offset: 10, totalPages: 0 });

    await fixture.whenStable();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('No trade orders found');
  });

  it('should load next page when page changes', async () => {
    const fixture = TestBed.createComponent(TradeList);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    // Initial load
    const req1 = httpMock.expectOne((r) => r.url === API_URL);
    req1.flush({ data: [{ id: '1' }], page: 1, offset: 10, totalPages: 3 });

    await fixture.whenStable();
    fixture.detectChanges();

    // Navigate to page 2
    component.onPageChange({ first: 10, rows: 10 });

    const req2 = httpMock.expectOne((r) => r.url === API_URL);
    expect(req2.request.params.get('page')).toBe('2');
    expect(req2.request.params.get('offset')).toBe('10');
    req2.flush({ data: [{ id: '11' }], page: 2, offset: 10, totalPages: 3 });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.page()).toBe(2);
  });

  it('should show error message when backend fails', async () => {
    const fixture = TestBed.createComponent(TradeList);
    fixture.detectChanges();

    const req = httpMock.expectOne((r) => r.url === API_URL);
    req.flush('Internal Server Error', { status: 500, statusText: 'Server Error' });

    await fixture.whenStable();
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector('[data-testid="error"]');
    expect(errorEl).toBeTruthy();
    expect(errorEl.textContent).toContain('Failed to load trade orders');
  });

  it('should allow retrying after an error', async () => {
    const fixture = TestBed.createComponent(TradeList);
    fixture.detectChanges();

    // First request fails
    const req1 = httpMock.expectOne((r) => r.url === API_URL);
    req1.flush('Error', { status: 500, statusText: 'Server Error' });

    await fixture.whenStable();
    fixture.detectChanges();

    // Verify retry button is present, then call retry
    const retryBtn = fixture.nativeElement.querySelector('[data-testid="retry-btn"]');
    expect(retryBtn).toBeTruthy();
    fixture.componentInstance.retry();
    fixture.detectChanges();

    // Flush all pending requests after retry (retry + lazy load re-trigger)
    const reqs = httpMock.match((r) => r.url === API_URL);
    expect(reqs.length).toBeGreaterThanOrEqual(1);
    reqs.forEach((r) =>
      r.flush({ data: [{ id: '1' }], page: 1, offset: 10, totalPages: 1 }),
    );

    await fixture.whenStable();
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector('[data-testid="error"]');
    expect(errorEl).toBeFalsy();

    const rows = fixture.nativeElement.querySelectorAll('table tbody tr');
    expect(rows.length).toBe(1);
  });
});
