import { TestBed } from '@angular/core/testing';
import { DetallePedido } from '../models/detalle-pedido.model';
import { EstadoPedido } from '../models/estado-pedido';
import { Pedido } from '../models/pedido.model';
import { PedidoRepository } from '../repositories/pedido.repository';
import { MenuService } from './menu.service';
import { PedidoService } from './pedido.service';

const CLAVES = ['restaurante.pedidos', 'restaurante.ultimoPedidoId', 'restaurante.sesion'];

function limpiarAlmacenamiento(): void {
  CLAVES.forEach(c => {
    localStorage.removeItem(c);
    sessionStorage.removeItem(c);
  });
}

describe('PedidoService', () => {
  let servicio: PedidoService;
  let repositorio: PedidoRepository;
  let menu: MenuService;

  // Crea una línea de pedido a partir del nombre del plato del menú.
  function detalle(nombrePlato: string, cantidad: number): DetallePedido {
    const plato = menu.listarPlatos().find(p => p.nombre === nombrePlato)!;
    return { plato, precio: plato.precio, cantidad, subtotal: plato.precio * cantidad };
  }

  // Los tres platos del caso TU01.
  function detallesTU01(): DetallePedido[] {
    return [detalle('Lomo saltado', 2), detalle('Ají de gallina', 1), detalle('Pollo a la plancha', 1)];
  }

  beforeEach(() => {
    limpiarAlmacenamiento();
    TestBed.configureTestingModule({});
    servicio = TestBed.inject(PedidoService);
    repositorio = TestBed.inject(PedidoRepository);
    menu = TestBed.inject(MenuService);
  });

  afterEach(limpiarAlmacenamiento);

  describe('TU01 Cálculo del presupuesto', () => {
    it('TU01: calcularPresupuesto suma 2 Lomo + 1 Ají + 1 Pollo = S/ 92.00', () => {
      expect(servicio.calcularPresupuesto(detallesTU01())).toBe(92);
    });

    it('TU01: registrarPedido guarda el presupuesto S/ 92.00', () => {
      const pedido = servicio.registrarPedido(4, detallesTU01());
      expect(pedido.presupuesto).toBe(92);
      expect(servicio.listarPedidos()[0].presupuesto).toBe(92);
    });

    it('TU01: presupuesto de una lista vacía es 0', () => {
      expect(servicio.calcularPresupuesto([])).toBe(0);
    });
  });

  describe('TU02 Validación de pedidos', () => {
    it('TU02: rechaza un pedido sin productos con mensaje en español', () => {
      expect(() => servicio.registrarPedido(1, [])).toThrowError('El pedido debe tener al menos un producto.');
    });

    it('TU02: un pedido rechazado no se guarda', () => {
      try {
        servicio.registrarPedido(1, []);
      } catch {
        // Se espera el error.
      }
      expect(servicio.listarPedidos().length).toBe(0);
      expect(localStorage.getItem('restaurante.pedidos')).toBeNull();
    });
  });

  describe('TU03 Validación de cantidades', () => {
    [0, -1, NaN, 1.5].forEach(cantidad => {
      it(`TU03: rechaza la cantidad ${cantidad} y no guarda nada`, () => {
        expect(servicio.validarCantidad(cantidad)).toBeFalse();
        expect(() => servicio.registrarPedido(1, [detalle('Lomo saltado', cantidad)]))
          .toThrowError('La cantidad de cada producto debe ser un entero mayor a cero.');
        expect(servicio.listarPedidos().length).toBe(0);
      });
    });

    it('TU03: acepta una cantidad entera válida', () => {
      expect(servicio.validarCantidad(3)).toBeTrue();
      const pedido = servicio.registrarPedido(1, [detalle('Lomo saltado', 3)]);
      expect(pedido.detalles[0].cantidad).toBe(3);
      expect(pedido.presupuesto).toBe(75);
    });
  });

  describe('Reglas adicionales', () => {
    [0, 11].forEach(mesa => {
      it(`rechaza la mesa ${mesa} (solo se permite de 1 a 10)`, () => {
        expect(() => servicio.registrarPedido(mesa, detallesTU01()))
          .toThrowError('La mesa debe ser un número entero entre 1 y 10.');
        expect(servicio.listarPedidos().length).toBe(0);
      });
    });

    it('los ids son consecutivos', () => {
      const a = servicio.registrarPedido(1, detallesTU01());
      const b = servicio.registrarPedido(2, detallesTU01());
      expect(a.id).toBe(1);
      expect(b.id).toBe(2);
    });

    it('un pedido nuevo empieza en PENDIENTE', () => {
      expect(servicio.registrarPedido(1, detallesTU01()).estado).toBe(EstadoPedido.PENDIENTE);
    });

    it('listarPedidos ordena por fechaHora y, si empatan, por id', () => {
      // Se escriben directo en el repositorio, en desorden, con fechas distintas.
      const base = { mesa: 1, detalles: [], presupuesto: 0, estado: EstadoPedido.PENDIENTE };
      const pedidos: Pedido[] = [
        { ...base, id: 1, fechaHora: '2024-01-01T12:00:00.000Z' },
        { ...base, id: 2, fechaHora: '2024-01-01T10:00:00.000Z' },
        { ...base, id: 4, fechaHora: '2024-01-01T11:00:00.000Z' },
        { ...base, id: 3, fechaHora: '2024-01-01T11:00:00.000Z' }
      ];
      pedidos.forEach(p => repositorio.guardar(p));
      expect(servicio.listarPedidos().map(p => p.id)).toEqual([2, 3, 4, 1]);
    });

    it('cambiarEstado rechaza un id que no existe', () => {
      expect(() => servicio.cambiarEstado(99, EstadoPedido.LISTO)).toThrowError('No existe el pedido número 99.');
    });
  });

  describe('TI01 Comunicación entre módulos', () => {
    it('TI01: un pedido registrado (pedidos) aparece al listar (cocina)', () => {
      servicio.registrarPedido(4, detallesTU01());
      const lista = servicio.listarPedidos();
      expect(lista.length).toBe(1);
      expect(lista[0].mesa).toBe(4);
      expect(lista[0].estado).toBe(EstadoPedido.PENDIENTE);
      expect(lista[0].detalles.map(d => `${d.cantidad} ${d.plato.nombre}`))
        .toEqual(['2 Lomo saltado', '1 Ají de gallina', '1 Pollo a la plancha']);
    });
  });

  describe('TI02 Persistencia temporal', () => {
    it('TI02: el estado cambiado se conserva en localStorage y en un servicio nuevo', () => {
      const pedido = servicio.registrarPedido(4, detallesTU01());
      servicio.cambiarEstado(pedido.id, EstadoPedido.LISTO);

      // Lectura directa del repositorio.
      expect(repositorio.listar()[0].estado).toBe(EstadoPedido.LISTO);
      // Lectura del texto guardado en localStorage.
      const guardado = JSON.parse(localStorage.getItem('restaurante.pedidos')!) as Pedido[];
      expect(guardado[0].estado).toBe(EstadoPedido.LISTO);

      // Una instancia nueva del servicio (como tras recargar la página).
      TestBed.resetTestingModule();
      const nuevo = TestBed.inject(PedidoService);
      expect(nuevo.listarPedidos()[0].estado).toBe(EstadoPedido.LISTO);
    });
  });
});
