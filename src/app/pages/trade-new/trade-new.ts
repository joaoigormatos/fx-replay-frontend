import { Component, inject } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { TradeOrderService } from '../../services/trade-order.service';

@Component({
  selector: 'app-trade-new',
  imports: [ReactiveFormsModule, SelectModule, InputNumberModule, ButtonModule, MessageModule, RouterLink],
  template: `
    <div class="page-header">
      <div class="page-header__breadcrumb">
        <a routerLink="/trades">Orders</a>
        <span>/</span>
        <span>New Order</span>
      </div>
      <h1 class="page-header__title">Create Trade Order</h1>
    </div>

    @if (errorMessage) {
      <div class="message-bar">
        <p-message severity="error" [text]="errorMessage" />
      </div>
    }

    @if (successMessage) {
      <div class="message-bar">
        <p-message severity="success" [text]="successMessage" />
      </div>
    }

    <div class="card">
      <div class="card__header">
        <div>
          <div class="card__title">Order Parameters</div>
          <div class="card__subtitle">Configure your trade order details</div>
        </div>
      </div>
      <div class="card__body">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-grid form-grid--two-col">
            <div class="form-field">
              <label class="form-field__label">Side</label>
              <p-select
                data-testid="side"
                formControlName="side"
                [options]="sideOptions"
                placeholder="Select side"
                class="w-full"
              />
            </div>

            <div class="form-field">
              <label class="form-field__label">Type</label>
              <p-select
                data-testid="type"
                formControlName="type"
                [options]="typeOptions"
                placeholder="Select type"
                class="w-full"
              />
            </div>

            <div class="form-field">
              <label class="form-field__label">Trading Pair</label>
              <p-select
                data-testid="pair"
                formControlName="pair"
                [options]="pairOptions"
                placeholder="Select pair"
                class="w-full"
              />
            </div>

            <div class="form-field">
              <label class="form-field__label">Status</label>
              <div style="padding: 10px 14px; background: var(--surface-overlay); border: 1px solid var(--surface-border); border-radius: var(--radius); color: var(--text-muted); font-size: 13px; font-family: var(--font-mono); letter-spacing: 0.5px; text-transform: uppercase;">
                open
              </div>
            </div>

            <div class="form-field">
              <label class="form-field__label">Amount</label>
              <p-inputnumber
                data-testid="amount"
                formControlName="amount"
                [minFractionDigits]="1"
                [maxFractionDigits]="2"
                [min]="0.01"
                placeholder="0.00"
                class="w-full"
              />
            </div>

            <div class="form-field">
              <label class="form-field__label">Price</label>
              <p-inputnumber
                data-testid="price"
                formControlName="price"
                [minFractionDigits]="1"
                [maxFractionDigits]="5"
                placeholder="0.00000"
                class="w-full"
              />
            </div>
          </div>

          <div class="form-actions" style="margin-top: 24px;">
            <p-button
              type="submit"
              label="Create Order"
              icon="pi pi-check"
              [disabled]="form.invalid || submitting"
              [loading]="submitting"
            />
            <p-button
              type="button"
              label="Cancel"
              severity="secondary"
              [outlined]="true"
              (onClick)="router.navigate(['/trades'])"
            />
          </div>
        </form>
      </div>
    </div>
  `,
})
export class TradeNew {
  private readonly tradeOrderService = inject(TradeOrderService);
  readonly router = inject(Router);

  sideOptions = ['buy', 'sell'];
  typeOptions = ['limit', 'market', 'stop'];
  pairOptions = ['BTCUSD', 'EURUSD', 'ETHUSD'];

  form = new FormGroup({
    side: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    type: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    pair: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    amount: new FormControl<number | null>(null, { validators: [Validators.required, Validators.min(0.01)] }),
    price: new FormControl<number | null>(null, { validators: [Validators.required] }),
  });

  submitting = false;
  errorMessage = '';
  successMessage = '';

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const value = this.form.getRawValue();

    this.tradeOrderService
      .create({
        side: value.side as 'buy' | 'sell',
        type: value.type as 'limit' | 'market' | 'stop',
        pair: value.pair,
        amount: value.amount!,
        price: value.price!,
      })
      .subscribe({
        next: () => {
          this.submitting = false;
          this.successMessage = 'Order created successfully!';
          this.form.reset();
        },
        error: (err) => {
          this.submitting = false;
          this.errorMessage = err.error?.message || 'Failed to create order';
        },
      });
  }
}
