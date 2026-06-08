import { Injectable, signal, computed, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface CartItem {
  productId: number;
  nome: string;
  preco: number;
  imagemUrl: string;
  quantidade: number;
  estoque: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private platformId = inject(PLATFORM_ID);
  private _items = signal<CartItem[]>([]);

  readonly items = this._items.asReadonly();
  readonly count = computed(() =>
    this._items().reduce((sum, item) => sum + item.quantidade, 0)
  );
  readonly total = computed(() =>
    this._items().reduce((sum, item) => sum + item.preco * item.quantidade, 0)
  );

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('cart');
      if (saved) {
        try {
          this._items.set(JSON.parse(saved));
        } catch {
          localStorage.removeItem('cart');
        }
      }
    }
  }

  adicionar(product: { id: number; nome: string; preco: number; imagemUrl: string; estoque: number }): void {
    const current = this._items();
    const existing = current.find((item) => item.productId === product.id);

    if (existing) {
      if (existing.quantidade >= existing.estoque) {
        return; // Limit reached
      }
      this._items.set(
        current.map((item) =>
          item.productId === product.id
            ? { ...item, quantidade: item.quantidade + 1 }
            : item
        )
      );
    } else {
      if (product.estoque <= 0) return; // Prevent adding if out of stock
      this._items.set([
        ...current,
        {
          productId: product.id,
          nome: product.nome,
          preco: product.preco,
          imagemUrl: product.imagemUrl,
          quantidade: 1,
          estoque: product.estoque,
        },
      ]);
    }

    this.save();
  }

  getQuantidade(productId: number): number {
    const item = this._items().find((item) => item.productId === productId);
    return item ? item.quantidade : 0;
  }

  remover(productId: number): void {
    this._items.set(this._items().filter((item) => item.productId !== productId));
    this.save();
  }

  atualizarQuantidade(productId: number, quantidade: number): void {
    if (quantidade <= 0) {
      this.remover(productId);
      return;
    }

    const itemToUpdate = this._items().find((item) => item.productId === productId);
    if (!itemToUpdate) return;
    
    // Clamp quantity
    const clampedQuantidade = Math.min(quantidade, itemToUpdate.estoque);

    this._items.set(
      this._items().map((item) =>
        item.productId === productId ? { ...item, quantidade: clampedQuantidade } : item
      )
    );
    this.save();
  }

  limpar(): void {
    this._items.set([]);
    this.save();
  }

  private save(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('cart', JSON.stringify(this._items()));
    }
  }
}
