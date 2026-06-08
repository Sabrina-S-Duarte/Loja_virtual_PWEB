import { Component, inject, signal } from '@angular/core';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { MenuService } from '../../services/menu.service';
import { FavoriteService } from '../../services/favorite.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  authService = inject(AuthService);
  cartService = inject(CartService);
  menuService = inject(MenuService);
  favoriteService = inject(FavoriteService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  menuOpen = signal(false);
  searchTerm = '';

  constructor() {
    this.route.queryParams.subscribe(params => {
      this.searchTerm = params['search'] || '';
    });
  }

  toggleMenu(): void {
    this.menuService.toggleSidebar();
  }

  closeMenu(): void {
    this.menuOpen.set(false);
    this.menuService.closeSidebar();
  }

  logout(): void {
    this.authService.logout();
    this.closeMenu();
  }

  onSearch(): void {
    if (this.searchTerm.trim()) {
      this.router.navigate(['/'], { queryParams: { search: this.searchTerm.trim() } });
      this.closeMenu();
    }
  }
}
