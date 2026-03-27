import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { TradeDetail } from './trade-detail';

const API_URL = 'http://localhost:3001/trade_orders';

describe('TradeDetail', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TradeDetail],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'trades', component: TradeDetail }]),
        { provide: ActivatedRoute, useValue: { params: of({ id: 'uuid-1' }) } },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the component and load the order', async () => {
    const fixture = TestBed.createComponent(TradeDetail);
    fixture.detectChanges();

    const req = httpMock.expectOne(`${API_URL}/uuid-1`);
    req.flush({
      id: 'uuid-1', side: 'buy', type: 'limit', amount: 1.5,
      price: 100000, status: 'open', pair: 'BTCUSD',
      createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
    });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('BTCUSD');
    expect(text).toContain('buy');
  });

  it('should show error when order not found', async () => {
    const fixture = TestBed.createComponent(TradeDetail);
    fixture.detectChanges();

    const req = httpMock.expectOne(`${API_URL}/uuid-1`);
    req.flush('Not found', { status: 404, statusText: 'Not Found' });

    await fixture.whenStable();
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector('[data-testid="error"]');
    expect(errorEl).toBeTruthy();
  });

  it('should update the order when form is submitted', async () => {
    const fixture = TestBed.createComponent(TradeDetail);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const req1 = httpMock.expectOne(`${API_URL}/uuid-1`);
    req1.flush({
      id: 'uuid-1', side: 'buy', type: 'limit', amount: 1.5,
      price: 100000, status: 'open', pair: 'BTCUSD',
      createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
    });

    await fixture.whenStable();
    fixture.detectChanges();

    component.form.patchValue({ amount: 3.0 });
    component.onUpdate();

    const req2 = httpMock.expectOne(`${API_URL}/uuid-1`);
    expect(req2.request.method).toBe('PUT');
    req2.flush({ id: 'uuid-1', amount: 3.0 });
  });

  it('should delete the order', async () => {
    const fixture = TestBed.createComponent(TradeDetail);
    fixture.detectChanges();

    const req1 = httpMock.expectOne(`${API_URL}/uuid-1`);
    req1.flush({
      id: 'uuid-1', side: 'buy', type: 'limit', amount: 1.5,
      price: 100000, status: 'open', pair: 'BTCUSD',
      createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z',
    });

    await fixture.whenStable();
    fixture.detectChanges();

    fixture.componentInstance.onDelete();

    const req2 = httpMock.expectOne(`${API_URL}/uuid-1`);
    expect(req2.request.method).toBe('DELETE');
    req2.flush(null, { status: 204, statusText: 'No Content' });
  });
});
