import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TradeOrder, CreateTradeOrder, UpdateTradeOrder, PaginatedResponse } from '../models/trade-order.model';

@Injectable({ providedIn: 'root' })
export class TradeOrderService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3001/trade_orders';

  getAll(page = 1, offset = 10): Observable<PaginatedResponse<TradeOrder>> {
    const params = new HttpParams().set('page', page.toString()).set('offset', offset.toString());
    return this.http.get<PaginatedResponse<TradeOrder>>(this.apiUrl, { params });
  }

  getOne(id: string): Observable<TradeOrder> {
    return this.http.get<TradeOrder>(`${this.apiUrl}/${id}`);
  }

  create(order: CreateTradeOrder): Observable<TradeOrder> {
    return this.http.post<TradeOrder>(this.apiUrl, order);
  }

  update(id: string, order: UpdateTradeOrder): Observable<TradeOrder> {
    return this.http.put<TradeOrder>(`${this.apiUrl}/${id}`, order);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
