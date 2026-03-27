import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe, UpperCasePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { TooltipModule } from 'primeng/tooltip';
import { TradeOrderService } from '../../services/trade-order.service';
import { TradeOrder } from '../../models/trade-order.model';

@Component({
  selector: 'app-trade-list',
  imports: [DatePipe, DecimalPipe, UpperCasePipe, TableModule, ButtonModule, TagModule, MessageModule, TooltipModule, RouterLink],
  template: `
    <div class="page-header">
      <h1 class="page-header__title">Trade Orders</h1>
    </div>

    @if (error()) {
      <div class="card">
        <div class="error-state" data-testid="error">
          <div class="error-state__icon"><i class="pi pi-exclamation-triangle"></i></div>
          <p class="error-state__text">Failed to load trade orders. Please try again.</p>
          <p-button
            data-testid="retry-btn"
            label="Retry"
            icon="pi pi-refresh"
            severity="secondary"
            (onClick)="retry()"
          />
        </div>
      </div>
    } @else if (orders().length === 0 && !loading()) {
      <div class="card">
        <div class="empty-state">
          <div class="empty-state__icon"><i class="pi pi-inbox"></i></div>
          <p class="empty-state__title">No trade orders found</p>
          <p class="empty-state__text">Create your first order to get started.</p>
          <a routerLink="/trades/new">
            <p-button label="Create Order" icon="pi pi-plus" />
          </a>
        </div>
      </div>
    } @else {
      <div class="card">
        <div class="card__header">
          <div>
            <div class="card__title">All Orders</div>
            <div class="card__subtitle">Manage and monitor your trading activity</div>
          </div>
          <a routerLink="/trades/new">
            <p-button label="New Order" icon="pi pi-plus" size="small" />
          </a>
        </div>

        <p-table
          [value]="orders()"
          [lazy]="true"
          [loading]="loading()"
          [paginator]="true"
          [rows]="offset()"
          [totalRecords]="totalRecords()"
          [first]="first()"
          [rowsPerPageOptions]="[10, 25, 50]"
          (onLazyLoad)="onPageChange($event)"
          [rowHover]="true"
        >
          <ng-template #header>
            <tr>
              <th>Pair</th>
              <th>Side</th>
              <th>Type</th>
              <th style="text-align:right">Amount</th>
              <th style="text-align:right">Price</th>
              <th>Status</th>
              <th>Date</th>
              <th style="text-align:center; width:90px">Actions</th>
            </tr>
          </ng-template>
          <ng-template #body let-order>
            <tr>
              <td><span class="cell-pair">{{ order.pair }}</span></td>
              <td>
                <p-tag
                  [value]="order.side | uppercase"
                  [styleClass]="order.side === 'buy' ? 'tag-buy' : 'tag-sell'"
                />
              </td>
              <td>
                <p-tag [value]="order.type | uppercase" styleClass="tag-type" />
              </td>
              <td style="text-align:right">
                <span class="cell-mono">{{ order.amount | number:'1.2-2' }}</span>
              </td>
              <td style="text-align:right">
                <span class="cell-mono">{{ order.price | number:'1.2-5' }}</span>
              </td>
              <td>
                <p-tag
                  [value]="order.status | uppercase"
                  [styleClass]="'tag-status-' + order.status"
                />
              </td>
              <td>
                <span style="font-size:12px; color:var(--text-muted)">
                  {{ order.createdAt | date:'MMM d, y HH:mm' }}
                </span>
              </td>
              <td style="text-align:center">
                <div style="display:flex; gap:2px; justify-content:center">
                  <p-button
                    icon="pi pi-eye"
                    [rounded]="true"
                    [text]="true"
                    severity="info"
                    size="small"
                    pTooltip="View details"
                    tooltipPosition="top"
                    (onClick)="viewOrder(order)"
                  />
                  <p-button
                    icon="pi pi-trash"
                    [rounded]="true"
                    [text]="true"
                    severity="danger"
                    size="small"
                    pTooltip="Delete order"
                    tooltipPosition="top"
                    (onClick)="deleteOrder(order)"
                  />
                </div>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>
    }
  `,
})
export class TradeList {
  private readonly tradeOrderService = inject(TradeOrderService);
  private readonly router = inject(Router);

  orders = signal<TradeOrder[]>([]);
  loading = signal(true);
  error = signal(false);
  page = signal(1);
  offset = signal(10);
  totalRecords = signal(0);
  first = signal(0);

  onPageChange(event: TableLazyLoadEvent | { first: number; rows: number }): void {
    const rows = event.rows ?? this.offset();
    const first = event.first ?? 0;
    const newPage = Math.floor(first / rows) + 1;

    this.page.set(newPage);
    this.offset.set(rows);
    this.first.set(first);
    this.loadOrders();
  }

  retry(): void {
    this.error.set(false);
    this.loadOrders();
  }

  viewOrder(order: TradeOrder): void {
    this.router.navigate(['/trades', order.id]);
  }

  deleteOrder(order: TradeOrder): void {
    this.tradeOrderService.delete(order.id).subscribe({
      next: () => this.loadOrders(),
      error: () => this.error.set(true),
    });
  }

  private loadOrders(): void {
    this.loading.set(true);
    this.tradeOrderService.getAll(this.page(), this.offset()).subscribe({
      next: (response) => {
        this.orders.set(response.data);
        this.totalRecords.set(response.totalPages * response.offset);
        this.loading.set(false);
        this.error.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }

  statusSeverity(status: string): 'success' | 'warn' | 'danger' | 'info' {
    switch (status) {
      case 'executed': return 'success';
      case 'cancelled': return 'danger';
      default: return 'info';
    }
  }
}
