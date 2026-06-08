import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface Category {
  id: number;
  nome: string;
}

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private http = inject(HttpClient);
  private apiUrl = '/api/categorias';

  categories = signal<Category[]>([]);

  constructor() {
    this.loadCategories();
  }

  async loadCategories(): Promise<void> {
    try {
      const data = await firstValueFrom(this.http.get<Category[]>(this.apiUrl));
      this.categories.set(data);
    } catch (err) {
      console.error('Erro ao carregar categorias', err);
    }
  }

  async createCategory(nome: string): Promise<void> {
    try {
      await firstValueFrom(this.http.post(this.apiUrl, { nome }));
      await this.loadCategories();
    } catch (err) {
      console.error('Erro ao criar categoria', err);
      throw err;
    }
  }

  async deleteCategory(id: number): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${this.apiUrl}/${id}`));
      await this.loadCategories();
    } catch (err) {
      console.error('Erro ao deletar categoria', err);
      throw err;
    }
  }

  async editCategory(id: number, nome: string): Promise<void> {
    try {
      await firstValueFrom(this.http.put(`${this.apiUrl}/${id}`, { nome }));
      await this.loadCategories();
    } catch (err) {
      console.error('Erro ao editar categoria', err);
      throw err;
    }
  }
}
