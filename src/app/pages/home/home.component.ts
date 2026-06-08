import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { FavoriteService } from '../../services/favorite.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  private productService = inject(ProductService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  cartService = inject(CartService);
  favoriteService = inject(FavoriteService);

  products = signal<Product[]>([]);
  filteredProducts = signal<Product[]>([]);
  loading = signal(true);
  addedId = signal<number | null>(null);

  searchQuery = signal<string>('');
  categoryQuery = signal<string>('');

  hasPromocoes = computed(() => this.products().some(p => p.precoPromocional != null));

  async ngOnInit(): Promise<void> {
    if (this.authService.isAdmin()) {
      this.router.navigate(['/admin']);
      return;
    }

    try {
      const prods = await this.productService.listar();
      this.products.set(prods);

      this.route.queryParams.subscribe(params => {
        const search = params['search'] || '';
        const category = params['categoria'] || '';
        
        this.searchQuery.set(search);
        this.categoryQuery.set(category);

        let filtered = prods;
        
        if (search) {
          const lowerSearch = search.toLowerCase();
          filtered = filtered.filter(p => p.nome.toLowerCase().includes(lowerSearch) || p.descricao.toLowerCase().includes(lowerSearch));
        }

        if (category) {
          if (category === 'Promoções') {
            filtered = filtered.filter(p => p.precoPromocional != null && p.precoPromocional > 0);
          } else {
            filtered = filtered.filter(p => p.categoria && p.categoria.includes(category));
          }
        }

        this.filteredProducts.set(filtered);
      });
    } catch (err) {
      console.error('Erro ao carregar produtos:', err);
    } finally {
      this.loading.set(false);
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
      preco: product.preco,
      imagemUrl: product.imagemUrl,
      estoque: product.estoque,
    });
    this.addedId.set(product.id);
    setTimeout(() => this.addedId.set(null), 1200);
  }

  async toggleFavorite(product: Product, event: Event) {
    event.stopPropagation();
    event.preventDefault();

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
}
