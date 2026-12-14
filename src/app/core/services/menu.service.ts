import { Injectable } from '@angular/core';
import { Plato } from '../models/plato.model';

// Menú de demostración definido en código.
@Injectable({ providedIn: 'root' })
export class MenuService {
  private readonly platos: Plato[] = [
    { id: 1, nombre: 'Lomo saltado', precio: 25 },
    { id: 2, nombre: 'Ají de gallina', precio: 22 },
    { id: 3, nombre: 'Pollo a la plancha', precio: 20 },
    { id: 4, nombre: 'Arroz chaufa', precio: 18 },
    { id: 5, nombre: 'Tallarín saltado', precio: 21 }
  ];

  listarPlatos(): Plato[] {
    return [...this.platos];
  }

  buscarPorId(id: number): Plato | undefined {
    return this.platos.find(p => p.id === id);
  }
}
