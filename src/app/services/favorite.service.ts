import { Injectable, signal, computed, inject, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Product } from './product.service';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private _favorites = signal<Product[]>([]);
  public favorites = this._favorites.asReadonly();
  
  public count = computed(() => this._favorites().length);
  public favoriteIds = computed(() => new Set(this._favorites().map(p => p.id)));

  constructor() {
    effect(() => {
      if (this.authService.isLoggedIn()) {
        this.carregarFavoritos();
      } else {
        this._favorites.set([]);
      }
    });
  }

  isFavorited(productId: number): boolean {
    return this.favoriteIds().has(productId);
  }

  async carregarFavoritos(): Promise<void> {
    if (!this.authService.isLoggedIn()) {
      this._favorites.set([]);
      return;
    }
    try {
      const data = await firstValueFrom(this.http.get<Product[]>('/api/favoritos'));
      this._favorites.set(data);
    } catch (err) {
      console.error('Erro ao carregar favoritos', err);
    }
  }

  async toggleFavorite(product: Product): Promise<void> {
    if (!this.authService.isLoggedIn()) {
      throw new Error('User not logged in');
    }

    const isFav = this.isFavorited(product.id);
    
    // Optimistic update
    if (isFav) {
      this._favorites.update(favs => favs.filter(f => f.id !== product.id));
      try {
        await firstValueFrom(this.http.delete(`/api/favoritos/${product.id}`));
      } catch (err) {
        // Revert on error
        this._favorites.update(favs => [...favs, product]);
        throw err;
      }
    } else {
      this._favorites.update(favs => [...favs, product]);
      try {
        await firstValueFrom(this.http.post('/api/favoritos', { productId: product.id }));
      } catch (err) {
        // Revert on error
        this._favorites.update(favs => favs.filter(f => f.id !== product.id));
        throw err;
      }
    }
  }
}
