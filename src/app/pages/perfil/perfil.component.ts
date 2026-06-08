import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.css',
})
export class PerfilComponent implements OnInit {
  authService = inject(AuthService);
  private router = inject(Router);

  nome = '';
  email = '';
  senha = '';
  
  loading = signal(false);
  error = signal('');
  success = signal('');

  showConfirmDelete = signal(false);

  ngOnInit(): void {
    const user = this.authService.user();
    if (user) {
      this.nome = user.nome;
      this.email = user.email;
    }
  }

  async onSave(): Promise<void> {
    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    try {
      // Send empty string as undefined for password so it doesn't update if blank
      await this.authService.atualizarPerfil(
        this.nome,
        this.email,
        this.senha ? this.senha : undefined
      );
      this.success.set('Perfil atualizado com sucesso!');
      this.senha = ''; // clear password field
    } catch (err: any) {
      this.error.set(err.message || 'Erro ao atualizar perfil');
    } finally {
      this.loading.set(false);
    }
  }

  confirmarDeletarConta(): void {
    this.showConfirmDelete.set(true);
  }

  cancelarDeletar(): void {
    this.showConfirmDelete.set(false);
  }

  async deletarConta(): Promise<void> {
    this.loading.set(true);
    try {
      await this.authService.deletarConta();
      this.router.navigate(['/']);
    } catch (err: any) {
      this.error.set(err.message || 'Erro ao deletar conta');
      this.loading.set(false);
      this.showConfirmDelete.set(false);
    }
  }
}
