import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { FavoriteService } from '../../services/favorite.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css'
})
export class ProductDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private authService = inject(AuthService);
  cartService = inject(CartService);
  favoriteService = inject(FavoriteService);

  product = signal<Product | null>(null);
  loading = signal(true);

  async ngOnInit() {
    this.route.paramMap.subscribe(async (params) => {
      const idParam = params.get('id');
      if (idParam) {
        const id = parseInt(idParam, 10);
        await this.loadProduct(id);
      }
    });
  }

  async loadProduct(id: number) {
    this.loading.set(true);
    try {
      const response = await this.productService.listar();
      const p = response.find((prod: Product) => prod.id === id);
      if (p) {
        this.product.set(p);
      } else {
        this.router.navigate(['/']);
      }
    } catch (e) {
      console.error(e);
      this.router.navigate(['/']);
    } finally {
      this.loading.set(false);
    }
  }

  async toggleFavorite(product: Product) {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    try {
      await this.favoriteService.toggleFavorite(product);
    } catch (e) {
      console.error(e);
    }
  }

  addToCart(product: Product): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.adicionar({
      id: product.id,
      nome: product.nome,
      preco: product.precoPromocional || product.preco,
      imagemUrl: product.imagemUrl,
      estoque: product.estoque
    });
  }
}
