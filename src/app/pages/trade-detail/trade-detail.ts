import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { TradeOrderService } from '../../services/trade-order.service';
import { TradeOrder } from '../../models/trade-order.model';

@Component({
  selector: 'app-trade-detail',
  imports: [
    DatePipe, ReactiveFormsModule, SelectModule, InputNumberModule,
    ButtonModule, MessageModule, TagModule, ConfirmDialogModule, RouterLink,
  ],
  providers: [ConfirmationService],
  template: `
    @if (error()) {
      <div class="card">
        <div class="error-state" data-testid="error">
          <div class="error-state__icon"><i class="pi pi-exclamation-triangle"></i></div>
          <p class="error-state__text">Failed to load trade order.</p>
          <a routerLink="/trades">
            <p-button label="Back to Orders" icon="pi pi-arrow-left" severity="secondary" />
          </a>
        </div>
      </div>
    } @else if (order()) {
      <div class="page-header">
        <div class="page-header__breadcrumb">
          <a routerLink="/trades">Orders</a>
          <span>/</span>
          <span>{{ order()!.pair }}</span>
        </div>
        <h1 class="page-header__title">Edit Trade Order</h1>
      </div>

      @if (successMessage()) {
        <div class="message-bar">
          <p-message severity="success" [text]="successMessage()" />
        </div>
      }
      @if (errorMessage()) {
        <div class="message-bar">
          <p-message severity="error" [text]="errorMessage()" />
        </div>
      }

      <div class="card">
        <div class="order-meta">
          <span class="order-meta__id">{{ order()!.id }}</span>
          <span class="order-meta__dot"></span>
          <p-tag
            [value]="order()!.status.toUpperCase()"
            [styleClass]="'tag-status-' + order()!.status"
          />
          <span class="order-meta__dot"></span>
          <span>Created {{ order()!.createdAt | date:'MMM d, y HH:mm' }}</span>
          <span class="order-meta__dot"></span>
          <span>Updated {{ order()!.updatedAt | date:'MMM d, y HH:mm' }}</span>
        </div>
        <div class="card__body">
          <form [formGroup]="form">
            <div class="form-grid form-grid--two-col">
              <div class="form-field">
                <label class="form-field__label">Side</label>
                <p-select formControlName="side" [options]="sideOptions" class="w-full" />
              </div>
              <div class="form-field">
                <label class="form-field__label">Type</label>
                <p-select formControlName="type" [options]="typeOptions" class="w-full" />
              </div>
              <div class="form-field">
                <label class="form-field__label">Trading Pair</label>
                <p-select formControlName="pair" [options]="pairOptions" class="w-full" />
              </div>
              <div class="form-field">
                <label class="form-field__label">Status</label>
                <p-select formControlName="status" [options]="statusOptions" class="w-full" />
              </div>
              <div class="form-field">
                <label class="form-field__label">Amount</label>
                <p-inputnumber formControlName="amount" [maxFractionDigits]="2" [min]="0.01" class="w-full" />
              </div>
              <div class="form-field">
                <label class="form-field__label">Price</label>
                <p-inputnumber formControlName="price" [maxFractionDigits]="5" class="w-full" />
              </div>
            </div>

            <div class="form-actions" style="margin-top: 24px;">
              <p-button
                label="Save Changes"
                icon="pi pi-check"
                [disabled]="form.invalid || saving()"
                [loading]="saving()"
                (onClick)="onUpdate()"
              />
              <p-button
                label="Delete"
                icon="pi pi-trash"
                severity="danger"
                [outlined]="true"
                [loading]="deleting()"
                (onClick)="onDelete()"
              />
              <p-button
                label="Back"
                severity="secondary"
                [outlined]="true"
                (onClick)="router.navigate(['/trades'])"
              />
            </div>
          </form>
        </div>

        <p-confirmDialog />
      </div>
    } @else {
      <div class="card">
        <div class="card__body" style="padding: 48px; text-align: center; color: var(--text-muted)">
          <i class="pi pi-spin pi-spinner" style="font-size: 24px"></i>
          <p style="margin-top: 12px">Loading order...</p>
        </div>
      </div>
    }
  `,
})
export class TradeDetail implements OnInit {
  private readonly tradeOrderService = inject(TradeOrderService);
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private readonly confirmationService = inject(ConfirmationService);

  order = signal<TradeOrder | null>(null);
  error = signal(false);
  saving = signal(false);
  deleting = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  sideOptions = ['buy', 'sell'];
  typeOptions = ['limit', 'market', 'stop'];
  pairOptions = ['BTCUSD', 'EURUSD', 'ETHUSD'];
  statusOptions = ['open', 'cancelled', 'executed'];

  form = new FormGroup({
    side: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    type: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    pair: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    amount: new FormControl<number | null>(null, { validators: [Validators.required, Validators.min(0.01)] }),
    price: new FormControl<number | null>(null, { validators: [Validators.required] }),
    status: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
  });

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.loadOrder(params['id']);
    });
  }

  onUpdate(): void {
    if (this.form.invalid) return;

    this.saving.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    const value = this.form.getRawValue();

    this.tradeOrderService
      .update(this.order()!.id, {
        side: value.side as 'buy' | 'sell',
        type: value.type as 'limit' | 'market' | 'stop',
        pair: value.pair,
        amount: value.amount!,
        price: value.price!,
        status: value.status as 'open' | 'cancelled' | 'executed',
      })
      .subscribe({
        next: (updated) => {
          this.order.set(updated);
          this.saving.set(false);
          this.successMessage.set('Order updated successfully!');
        },
        error: (err) => {
          this.saving.set(false);
          this.errorMessage.set(err.error?.message || 'Failed to update order');
        },
      });
  }

  onDelete(): void {
    this.deleting.set(true);
    this.tradeOrderService.delete(this.order()!.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.router.navigate(['/trades']);
      },
      error: (err) => {
        this.deleting.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to delete order');
      },
    });
  }

  private loadOrder(id: string): void {
    this.tradeOrderService.getOne(id).subscribe({
      next: (order) => {
        this.order.set(order);
        this.form.patchValue({
          side: order.side,
          type: order.type,
          pair: order.pair,
          amount: order.amount,
          price: order.price,
          status: order.status,
        });
      },
      error: () => this.error.set(true),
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
