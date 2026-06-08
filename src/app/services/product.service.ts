import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface Product {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  imagemUrl: string;
  categoria: string;
  precoPromocional?: number;
  estoque: number;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);

  async listar(): Promise<Product[]> {
    return firstValueFrom(this.http.get<Product[]>('/api/produtos'));
  }

  async buscar(id: number): Promise<Product> {
    return firstValueFrom(this.http.get<Product>(`/api/produtos/${id}`));
  }

  async criar(product: Partial<Product>): Promise<Product> {
    return firstValueFrom(this.http.post<Product>('/api/produtos', product));
  }

  async editar(id: number, product: Partial<Product>): Promise<Product> {
    return firstValueFrom(this.http.put<Product>(`/api/produtos/${id}`, product));
  }

  async deletar(id: number): Promise<void> {
    await firstValueFrom(this.http.delete(`/api/produtos/${id}`));
  }
}
