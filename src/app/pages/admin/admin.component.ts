import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ProductService, Product } from '../../services/product.service';
import { OrderService, Order } from '../../services/order.service';
import { CategoryService } from '../../services/category.service';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, DecimalPipe, DatePipe],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css',
})
export class AdminComponent implements OnInit {
  private authService = inject(AuthService);
  productService = inject(ProductService);
  orderService = inject(OrderService);
  categoryService = inject(CategoryService);
  private http = inject(HttpClient);

  // Estado
  products = signal<Product[]>([]);
  orders = signal<Order[]>([]);
  loading = signal(true);
  error = signal('');
  success = signal('');
  uploadingImage = signal(false);

  // Formulário de produto
  editingId = signal<number | null>(null);
  formNome = '';
  formDescricao = '';
  formPreco = '';
  formImagemUrl = '';
  formEstoque = '';
  formCategorias: string[] = [];
  formPrecoPromocional = '';

  isDropdownOpen = signal(false);

  formNomeCategoria = '';
  editingCategoriaId = signal<number | null>(null);

  activeTab = signal<'produtos' | 'pedidos' | 'categorias'>('produtos');

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  async loadData(): Promise<void> {
    this.loading.set(true);
    try {
      const [products, orders] = await Promise.all([
        this.productService.listar(),
        this.orderService.todosPedidos(),
      ]);
      this.products.set(products);
      this.orders.set(orders);
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      this.loading.set(false);
    }
  }

  setTab(tab: 'produtos' | 'pedidos'): void {
    this.activeTab.set(tab);
  }

  editProduct(product: Product): void {
    this.editingId.set(product.id);
    this.formNome = product.nome;
    this.formDescricao = product.descricao;
    this.formPreco = String(product.preco);
    this.formImagemUrl = product.imagemUrl;
    this.formEstoque = String(product.estoque);
    this.formCategorias = product.categoria ? product.categoria.split(', ') : [];
    this.formPrecoPromocional = product.precoPromocional ? String(product.precoPromocional) : '';
    this.error.set('');
    this.success.set('');
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.clearForm();
  }

  clearForm(): void {
    this.formNome = '';
    this.formDescricao = '';
    this.formPreco = '';
    this.formImagemUrl = '';
    this.formEstoque = '';
    this.formCategorias = [];
    this.formPrecoPromocional = '';
    this.error.set('');
  }

  async uploadImage(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    const formData = new FormData();
    formData.append('file', file);

    this.uploadingImage.set(true);
    this.error.set('');

    try {
      const res = await firstValueFrom<{url: string}>(this.http.post<{url: string}>('/api/upload', formData));
      this.formImagemUrl = res.url;
      this.success.set('Imagem enviada com sucesso!');
    } catch (err: any) {
      this.error.set(err.error?.error || 'Erro ao fazer upload da imagem');
    } finally {
      this.uploadingImage.set(false);
      input.value = '';
    }
  }

  async saveProduct(): Promise<void> {
    this.error.set('');
    this.success.set('');

    if (!this.formNome || !this.formPreco) {
      this.error.set('Nome e preço são obrigatórios');
      return;
    }

    try {
      const data = {
        nome: this.formNome,
        descricao: this.formDescricao,
        preco: parseFloat(this.formPreco),
        imagemUrl: this.formImagemUrl,
        estoque: parseInt(this.formEstoque || '0', 10),
        categoria: this.formCategorias.join(', '),
        precoPromocional: this.formPrecoPromocional ? parseFloat(this.formPrecoPromocional) : undefined,
      };

      if (this.editingId()) {
        await this.productService.editar(this.editingId()!, data);
        this.success.set('Produto atualizado com sucesso!');
      } else {
        await this.productService.criar(data);
        this.success.set('Produto criado com sucesso!');
      }

      this.cancelEdit();
      await this.loadData();
    } catch (err: any) {
      this.error.set(err.error?.error || err.message || 'Erro ao salvar produto');
    }
  }

  async deleteProduct(id: number): Promise<void> {
    this.error.set('');
    this.success.set('');

    try {
      await this.productService.deletar(id);
      this.success.set('Produto removido com sucesso!');
      await this.loadData();
    } catch (err: any) {
      this.error.set(err.error?.error || err.message || 'Erro ao remover produto');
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

  toggleDropdown(): void {
    this.isDropdownOpen.set(!this.isDropdownOpen());
  }

  toggleCategoria(cat: string): void {
    if (this.formCategorias.includes(cat)) {
      this.formCategorias = this.formCategorias.filter(c => c !== cat);
    } else {
      this.formCategorias.push(cat);
    }
  }

  getCategoriasSelecionadas(): string {
    if (this.formCategorias.length === 0) return 'Selecione as categorias...';
    if (this.formCategorias.length === 1) return this.formCategorias[0];
    return `${this.formCategorias.length} categorias selecionadas`;
  }

  async saveCategoria() {
    if (!this.formNomeCategoria.trim()) return;
    try {
      if (this.editingCategoriaId()) {
        await this.categoryService.editCategory(this.editingCategoriaId()!, this.formNomeCategoria.trim());
        this.success.set('Categoria editada!');
        this.editingCategoriaId.set(null);
      } else {
        await this.categoryService.createCategory(this.formNomeCategoria.trim());
        this.success.set('Categoria criada!');
      }
      this.formNomeCategoria = '';
      setTimeout(() => this.success.set(''), 3000);
    } catch (err: any) {
      this.error.set(err.error?.error || 'Erro ao salvar categoria');
      setTimeout(() => this.error.set(''), 3000);
    }
  }

  editCategoria(cat: {id: number, nome: string}) {
    this.editingCategoriaId.set(cat.id);
    this.formNomeCategoria = cat.nome;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEditCategoria() {
    this.editingCategoriaId.set(null);
    this.formNomeCategoria = '';
  }

  async deleteCategoria(id: number) {
    if (confirm('Deletar esta categoria? Produtos associados não serão apagados, mas a categoria deixará de existir nas opções.')) {
      try {
        await this.categoryService.deleteCategory(id);
      } catch (err: any) {
        this.error.set(err.error?.error || 'Erro ao deletar categoria');
        setTimeout(() => this.error.set(''), 3000);
      }
    }
  }
}
