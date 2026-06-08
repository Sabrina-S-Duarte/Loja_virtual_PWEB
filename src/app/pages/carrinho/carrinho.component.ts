import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-carrinho',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './carrinho.component.html',
  styleUrl: './carrinho.component.css',
})
export class CarrinhoComponent {
  cartService = inject(CartService);
  private orderService = inject(OrderService);
  authService = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal('');
  success = signal(false);

  incrementar(productId: number): void {
    const item = this.cartService.items().find((i) => i.productId === productId);
    if (item) {
      this.cartService.atualizarQuantidade(productId, item.quantidade + 1);
    }
  }

  decrementar(productId: number): void {
    const item = this.cartService.items().find((i) => i.productId === productId);
    if (item) {
      this.cartService.atualizarQuantidade(productId, item.quantidade - 1);
    }
  }

  remover(productId: number): void {
    this.cartService.remover(productId);
  }

  async confirmarCompra(): Promise<void> {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.loading.set(true);
    this.error.set('');

    try {
      const items = this.cartService.items().map((item) => ({
        productId: item.productId,
        nome: item.nome,
        quantidade: item.quantidade,
        precoUnitario: item.preco,
      }));

      await this.orderService.emitirPedido(items, this.cartService.total());
      this.cartService.limpar();
      this.success.set(true);
    } catch (err: any) {
      this.error.set(err.error?.error || err.message || 'Erro ao emitir pedido');
    } finally {
      this.loading.set(false);
    }
  }
}
