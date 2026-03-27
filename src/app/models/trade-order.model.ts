export interface TradeOrder {
  id: string;
  side: 'buy' | 'sell';
  type: 'limit' | 'market' | 'stop';
  amount: number;
  price: number;
  status: 'open' | 'cancelled' | 'executed';
  pair: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTradeOrder {
  side: 'buy' | 'sell';
  type: 'limit' | 'market' | 'stop';
  amount: number;
  price: number;
  pair: string;
}

export interface UpdateTradeOrder {
  side?: 'buy' | 'sell';
  type?: 'limit' | 'market' | 'stop';
  amount?: number;
  price?: number;
  pair?: string;
  status?: 'open' | 'cancelled' | 'executed';
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  offset: number;
  totalPages: number;
}
