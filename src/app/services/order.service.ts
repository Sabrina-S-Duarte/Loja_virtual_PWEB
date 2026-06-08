import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface OrderItem {
  productId: number;
  nome: string;
  quantidade: number;
  precoUnitario: number;
}

export interface Order {
  id: number;
  userId: number;
  userName?: string;
  items: OrderItem[];
  total: number;
  status: 'pendente' | 'confirmado' | 'enviado';
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);

  async emitirPedido(items: OrderItem[], total: number): Promise<Order> {
    return firstValueFrom(
      this.http.post<Order>('/api/pedidos', { items, total })
    );
  }

  async meusPedidos(): Promise<Order[]> {
    return firstValueFrom(this.http.get<Order[]>('/api/pedidos'));
  }

  async todosPedidos(): Promise<Order[]> {
    return firstValueFrom(this.http.get<Order[]>('/api/pedidos/todos'));
  }
}
