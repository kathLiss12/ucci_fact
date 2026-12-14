# Pruebas del proyecto Software Restaurante

Fecha de ejecución: **2026-12-13**. Navegador: Chrome Headless 158 (Linux).

## Cómo ejecutarlas
```bash
npm run test:ci     # pruebas unitarias e integración (Karma + Jasmine, una sola ejecución, sin ventana)
npx ng test         # modo interactivo (queda observando cambios)
```
`test:ci` usa el lanzador `ChromeHeadlessNoSandbox` definido en `karma.conf.js` (Chrome sin ventana y con `--no-sandbox`). Los archivos de prueba están junto al código (`*.spec.ts`).
Las pruebas funcionales (TF) se hicieron a mano sobre la interfaz real (`npx ng serve`, http://localhost:4200) usando Chrome headless controlado por script.

## Resultado de Karma (real)
```
Chrome Headless 158.0.0.0 (Linux 0.0.0): Executed 35 of 35 SUCCESS
TOTAL: 35 SUCCESS
```
35 pruebas ejecutadas, 35 aprobadas, 0 fallidas. Las pruebas TU/TI están repartidas en estos archivos: `pedido.service.spec.ts`, `auth.service.spec.ts`, `auth.guard.spec.ts`, `pedido.repository.spec.ts`, `app.component.spec.ts`.

## Casos de prueba
| Código | Tipo | Descripción | Entrada | Resultado esperado | Resultado obtenido | Estado | Cómo se verificó |
|---|---|---|---|---|---|---|---|
| TU01 | Unitaria | Cálculo del presupuesto | 2 Lomo saltado + 1 Ají de gallina + 1 Pollo a la plancha | S/ 92.00 | 92 con `calcularPresupuesto` y con `registrarPedido` | Aprobado | Karma automático |
| TU02 | Unitaria | Pedido sin productos | `registrarPedido(1, [])` | Error «El pedido debe tener al menos un producto.» y nada guardado | Error lanzado; localStorage sin pedidos | Aprobado | Karma automático |
| TU03 | Unitaria | Validación de cantidades | 0, -1, NaN, 1.5 y 3 | Las cuatro primeras se rechazan; 3 se acepta | Rechazadas con error y sin guardar; 3 aceptada (S/ 75.00) | Aprobado | Karma automático |
| TF01 | Funcional | Inicio de sesión | mozo/mozo123, cocina/cocina123 y mozo/mala | Cada rol entra a su módulo; credenciales malas muestran error | mozo a `/pedidos`, cocina a `/cocina`; error «Usuario o contraseña incorrectos» | Aprobado | UI manual en Chrome headless |
| TF02 | Funcional | Registrar pedido | Mesa 4, 2 Lomo, 1 Ají, 1 Pollo | Confirmación con número de pedido, S/ 92.00 | «Pedido #1 registrado para la Mesa 4. Presupuesto: S/ 92.00» | Aprobado | UI manual en Chrome headless |
| TF03 | Funcional | Pizarra de cocina | Sesión cocina tras TF02 | Pedido con mesa, platos, cantidades y PENDIENTE | Pedido #1, Mesa 4, 2× Lomo saltado, 1× Ají de gallina, 1× Pollo a la plancha, PENDIENTE | Aprobado | UI manual en Chrome headless |
| TF04 | Funcional | Cambiar a LISTO | Botón LISTO en el pedido #1, luego recarga | Estado LISTO visible, también tras recargar | LISTO antes y después de recargar | Aprobado | UI manual en Chrome headless |
| TI01 | Integración | Pedidos a cocina | Registrar con `PedidoService` y listar | Aparece con mesa, detalles y PENDIENTE | Aparece con los datos esperados (también visto en la UI en TF03) | Aprobado | Karma automático y UI |
| TI02 | Integración | Persistencia temporal | `cambiarEstado` a LISTO y nueva lectura | El estado se conserva | Conservado en repositorio, localStorage y servicio nuevo (y tras recargar en la UI) | Aprobado | Karma automático y UI |

### Pruebas adicionales (Karma, aprobadas)
- Mesa 0 y 11 rechazadas; ids consecutivos; estado inicial PENDIENTE; orden por fecha y hora y luego por id; `cambiarEstado` con id inexistente rechazado; presupuesto vacío = 0.
- `AuthService`: login correcto de ambos usuarios, contraseña o usuario incorrecto, usuario con espacios, campos vacíos, la sesión no guarda la contraseña, cierre de sesión, sesión dañada tratada como sin sesión.
- `authGuard`: sin sesión va a `/login`, rol equivocado va a su módulo, rol correcto accede.
- `PedidoRepository`: JSON dañado o que no es lista se trata como lista vacía.
- `AppComponent`: se crea y contiene `router-outlet`.
- Además, en la UI: abrir `/cocina` sin sesión redirige a `/login`; cerrar sesión vuelve a `/login`.

## Errores encontrados y corregidos
Ninguno. El código de producción no se modificó en esta etapa. Solo se reemplazó la prueba por defecto `app.component.spec.ts`, que fallaba por referirse a contenido de la plantilla inicial de Angular.

## Limitaciones
- Las pruebas TF son manuales (con script temporal) y no quedan como prueba automática en el repositorio.
- No se probó en otros navegadores (solo Chrome) ni en pantallas táctiles o distintos tamaños.
- No hay pruebas automáticas de los componentes de pantalla (login, pedidos, cocina); se cubren solo con las pruebas funcionales manuales.
- No se midió cobertura de código.
- No se probaron almacenamiento lleno ni varias pestañas a la vez.
