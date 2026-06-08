import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MenuService } from '../../services/menu.service';
import { CategoryService } from '../../services/category.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit {
  menuService = inject(MenuService);
  categoryService = inject(CategoryService);

  ngOnInit() {
    this.categoryService.loadCategories();
  }

  closeSidebar() {
    this.menuService.closeSidebar();
  }
}
