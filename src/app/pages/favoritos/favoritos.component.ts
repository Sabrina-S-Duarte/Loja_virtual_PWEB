import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { FavoriteService } from '../../services/favorite.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../services/product.service';

@Component({
  selector: 'app-favoritos',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './favoritos.component.html',
  styleUrl: './favoritos.component.css'
})
export class FavoritosComponent implements OnInit {
  favoriteService = inject(FavoriteService);
  cartService = inject(CartService);
  authService = inject(AuthService);
  router = inject(Router);

  ngOnInit() {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
    }
  }

  addToCart(product: Product): void {
    this.cartService.adicionar({
      id: product.id,
      nome: product.nome,
      preco: product.precoPromocional || product.preco,
      imagemUrl: product.imagemUrl,
      estoque: product.estoque
    });
  }

  async removeFavorite(product: Product) {
    try {
      await this.favoriteService.toggleFavorite(product);
    } catch (e) {
      console.error(e);
    }
  }
}
