import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './cadastro.component.html',
  styleUrl: './cadastro.component.css',
})
export class CadastroComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  nome = '';
  email = '';
  senha = '';
  error = signal('');
  loading = signal(false);

  async onCadastro(): Promise<void> {
    this.error.set('');
    this.loading.set(true);
    try {
      await this.authService.cadastro(this.nome, this.email, this.senha);
      this.router.navigate(['/']);
    } catch (err: any) {
      this.error.set(err.message);
    } finally {
      this.loading.set(false);
    }
  }
}
