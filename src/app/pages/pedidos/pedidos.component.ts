import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe, DatePipe } from '@angular/common';
import { OrderService, Order } from '../../services/order.service';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [RouterLink, DecimalPipe, DatePipe],
  templateUrl: './pedidos.component.html',
  styleUrl: './pedidos.component.css',
})
export class PedidosComponent implements OnInit {
  private orderService = inject(OrderService);

  orders = signal<Order[]>([]);
  loading = signal(true);

  async ngOnInit(): Promise<void> {
    try {
      const orders = await this.orderService.meusPedidos();
      this.orders.set(orders);
    } catch (err) {
      console.error('Erro ao carregar pedidos:', err);
    } finally {
      this.loading.set(false);
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'pendente': return '⏳ Pendente';
      case 'confirmado': return '✅ Confirmado';
      case 'enviado': return '📦 Enviado';
      default: return status;
    }
  }
}
