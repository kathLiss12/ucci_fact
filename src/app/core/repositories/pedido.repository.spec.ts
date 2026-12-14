import { TestBed } from '@angular/core/testing';
import { PedidoRepository } from './pedido.repository';

describe('PedidoRepository', () => {
  let repositorio: PedidoRepository;

  beforeEach(() => {
    localStorage.removeItem('restaurante.pedidos');
    localStorage.removeItem('restaurante.ultimoPedidoId');
    repositorio = TestBed.inject(PedidoRepository);
  });

  afterEach(() => {
    localStorage.removeItem('restaurante.pedidos');
    localStorage.removeItem('restaurante.ultimoPedidoId');
  });

  it('listar devuelve lista vacía si el JSON está dañado', () => {
    localStorage.setItem('restaurante.pedidos', '{no es json');
    expect(repositorio.listar()).toEqual([]);
  });

  it('listar devuelve lista vacía si el JSON no es una lista', () => {
    localStorage.setItem('restaurante.pedidos', '{"a":1}');
    expect(repositorio.listar()).toEqual([]);
  });

  it('siguienteId funciona con datos dañados y empieza en 1', () => {
    localStorage.setItem('restaurante.pedidos', 'basura');
    expect(repositorio.siguienteId()).toBe(1);
  });
});
