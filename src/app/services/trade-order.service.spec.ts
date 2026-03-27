import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TradeOrderService } from './trade-order.service';

const API_URL = 'http://localhost:3001/trade_orders';

describe('TradeOrderService', () => {
  let service: TradeOrderService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TradeOrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch paginated trade orders with default params', () => {
    const mockResponse = {
      data: [{ id: '1', side: 'buy', type: 'limit', amount: 1, price: 100000, status: 'open', pair: 'BTCUSD', createdAt: '', updatedAt: '' }],
      page: 1,
      offset: 10,
      totalPages: 1,
    };

    service.getAll().subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${API_URL}?page=1&offset=10`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should fetch paginated trade orders with custom page and offset', () => {
    const mockResponse = { data: [], page: 3, offset: 20, totalPages: 5 };

    service.getAll(3, 20).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${API_URL}?page=3&offset=20`);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should create a trade order', () => {
    const newOrder = { side: 'buy' as const, type: 'limit' as const, amount: 1.5, price: 100000, pair: 'BTCUSD' };
    const createdOrder = { id: '1', ...newOrder, status: 'open', createdAt: '', updatedAt: '' };

    service.create(newOrder).subscribe((order) => {
      expect(order).toEqual(createdOrder);
    });

    const req = httpMock.expectOne(API_URL);
    expect(req.request.method).toBe('POST');
    req.flush(createdOrder);
  });

  it('should fetch a single trade order by id', () => {
    const order = { id: 'uuid-1', side: 'buy', type: 'limit', amount: 1, price: 100000, status: 'open', pair: 'BTCUSD', createdAt: '', updatedAt: '' };

    service.getOne('uuid-1').subscribe((result) => {
      expect(result).toEqual(order);
    });

    const req = httpMock.expectOne(`${API_URL}/uuid-1`);
    expect(req.request.method).toBe('GET');
    req.flush(order);
  });

  it('should update a trade order', () => {
    const updateData = { amount: 2.5 };
    const updated = { id: 'uuid-1', side: 'buy', type: 'limit', amount: 2.5, price: 100000, status: 'open', pair: 'BTCUSD', createdAt: '', updatedAt: '' };

    service.update('uuid-1', updateData).subscribe((result) => {
      expect(result).toEqual(updated);
    });

    const req = httpMock.expectOne(`${API_URL}/uuid-1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updateData);
    req.flush(updated);
  });

  it('should delete a trade order', () => {
    service.delete('uuid-1').subscribe();

    const req = httpMock.expectOne(`${API_URL}/uuid-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
