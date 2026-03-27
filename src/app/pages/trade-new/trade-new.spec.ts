import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TradeNew } from './trade-new';

describe('TradeNew', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TradeNew],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(TradeNew);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should have a form with required fields', () => {
    const fixture = TestBed.createComponent(TradeNew);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('form')).toBeTruthy();
    expect(compiled.querySelector('[data-testid="side"]')).toBeTruthy();
    expect(compiled.querySelector('[data-testid="type"]')).toBeTruthy();
    expect(compiled.querySelector('[data-testid="pair"]')).toBeTruthy();
    expect(compiled.querySelector('[data-testid="amount"]')).toBeTruthy();
    expect(compiled.querySelector('[data-testid="price"]')).toBeTruthy();
  });

  it('should submit the form and call the API', async () => {
    const fixture = TestBed.createComponent(TradeNew);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.form.setValue({
      side: 'buy',
      type: 'limit',
      pair: 'BTCUSD',
      amount: 1.5,
      price: 100000,
    });

    component.onSubmit();

    const req = httpMock.expectOne('http://localhost:3001/trade_orders');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      side: 'buy',
      type: 'limit',
      pair: 'BTCUSD',
      amount: 1.5,
      price: 100000,
    });
    req.flush({ id: '1', ...req.request.body, status: 'open', createdAt: '', updatedAt: '' });
  });
});
