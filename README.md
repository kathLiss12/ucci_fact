# Software Restaurante

Aplicación web de demostración para la gestión de pedidos y cocina de un restaurante.
Trabajo final del curso de Construcción de Software.

> Estado: **Etapas 1 a 6 completadas. Listo para desplegar en GitHub Pages**.

## Alcance

- Solo frontend, hecho con **Angular 17** (sin backend, sin base de datos, sin servicios externos).
- Los datos viven en el navegador: usuarios y platos definidos en código, pedidos guardados en `localStorage`.
- Funciona sin conexión a internet y puede publicarse en GitHub Pages.

## Funcionalidades

1. **Inicio de sesión** con roles (`mozo` y `cocina`).
2. **Gestión de pedidos** (rol MOZO): elegir mesa (1 a 10), agregar platos y cantidades, quitar productos, ver subtotales y presupuesto, registrar el pedido.
3. **Pizarra de cocina** (rol COCINA): ver pedidos ordenados por hora y cambiar su estado: `PENDIENTE`, `EN PREPARACIÓN`, `LISTO`.
4. **Cierre de sesión**, con bloqueo de las pantallas protegidas.

### Usuarios de demostración

| Usuario | Contraseña | Rol |
|---|---|---|
| mozo | mozo123 | MOZO |
| cocina | cocina123 | COCINA |

### Menú de demostración

| Plato | Precio |
|---|---:|
| Lomo saltado | S/ 25.00 |
| Ají de gallina | S/ 22.00 |
| Pollo a la plancha | S/ 20.00 |
| Arroz chaufa | S/ 18.00 |
| Tallarín saltado | S/ 21.00 |

## Tecnologías

- Angular 17 (componentes standalone), TypeScript, HTML5, CSS3.
- Pruebas: Jasmine + Karma (incluidas con Angular).
- Persistencia temporal: `localStorage` del navegador.

## Arquitectura

Se mantiene la idea de MVC, adaptada a Angular:

| Capa | Equivalente en Angular |
|---|---|
| Model | Interfaces y enums en `core/models` |
| Service | Servicios en `core/services` (lógica y cálculos) |
| Repository | Servicio de almacenamiento en `localStorage` |
| Controller | Guards de ruta y lógica de los componentes |
| View | Componentes (HTML + CSS) en `features` |

Flujo de datos:

```
Componente (vista) -> Servicio (reglas de negocio) -> Repositorio (localStorage) -> Modelos
```

Los componentes nunca leen `localStorage` directamente. El mozo y la cocina comparten los pedidos a través del mismo repositorio.

## Estructura de carpetas prevista

```
software-restaurante/
├── README.md
├── package.json
├── angular.json
└── src/
    ├── index.html
    ├── styles.css                      # estilos globales y colores de marca
    └── app/
        ├── app.component.ts
        ├── app.config.ts
        ├── app.routes.ts               # rutas /login, /pedidos, /cocina
        ├── core/
        │   ├── models/
        │   │   ├── plato.model.ts
        │   │   ├── detalle-pedido.model.ts
        │   │   ├── pedido.model.ts
        │   │   ├── estado-pedido.ts    # PENDIENTE | EN_PREPARACION | LISTO
        │   │   ├── rol.ts              # MOZO | COCINA
        │   │   └── usuario.model.ts
        │   ├── services/
        │   │   ├── auth.service.ts     # login, logout, sesión
        │   │   ├── menu.service.ts     # platos de demostración
        │   │   └── pedido.service.ts   # validaciones y presupuesto
        │   ├── repositories/
        │   │   └── pedido.repository.ts  # lectura/escritura en localStorage
        │   └── guards/
        │       └── auth.guard.ts       # protege rutas según sesión y rol
        └── features/
            ├── login/
            ├── pedidos/
            ├── cocina/
            └── shared/                 # barra superior con botón de cerrar sesión
```

## Cómo se comunican los componentes

1. `login` llama a `AuthService`, que valida contra los usuarios en código, guarda la sesión y redirige según el rol.
2. `auth.guard` revisa la sesión y el rol antes de abrir `/pedidos` o `/cocina`. Sin sesión, redirige a `/login`.
3. `pedidos` usa `MenuService` para listar platos y `PedidoService` para calcular el presupuesto y registrar el pedido. `PedidoService` valida y guarda mediante `PedidoRepository`.
4. `cocina` lee los pedidos desde `PedidoService`, los ordena por hora y cambia el estado. Tiene un botón de actualizar que vuelve a leer los datos.
5. Cerrar sesión borra la sesión y vuelve a `/login`.

## Reglas de negocio

- Un pedido sin productos se rechaza.
- Una cantidad menor o igual a cero se rechaza.
- Presupuesto = suma de (precio × cantidad) de cada detalle.
- El ID del pedido es consecutivo. Un pedido nuevo empieza en `PENDIENTE` y guarda fecha y hora.

## Diseño visual

Vino oscuro (principal), crema o beige (secundario), fondo blanco cálido y detalles dorados suaves. Diseño responsive para computadora y tablet. Sin imágenes externas.

## Pruebas
Detalle completo, bugs y limitaciones en [docs/PRUEBAS.md](docs/PRUEBAS.md). Ejecución del 2026-12-13: Karma 35 de 35 pruebas aprobadas; pruebas funcionales hechas en la interfaz con Chrome headless.

| Código | Tipo | Caso | Resultado esperado | Resultado obtenido | Estado |
|---|---|---|---|---|---|
| TU01 | Unitaria | 2 Lomo saltado + 1 Ají de gallina + 1 Pollo a la plancha | S/ 92.00 | S/ 92.00 | Aprobado |
| TU02 | Unitaria | Registrar pedido sin productos | Se rechaza | Se rechaza y no se guarda | Aprobado |
| TU03 | Unitaria | Cantidad cero, negativa, NaN o decimal | Se rechaza | Se rechaza | Aprobado |
| TF01 | Funcional | Login con credenciales correctas | Accede a su módulo según el rol | mozo a /pedidos, cocina a /cocina | Aprobado |
| TF02 | Funcional | Registrar pedido desde la interfaz | Confirmación y número de pedido | «Pedido #1 registrado... S/ 92.00» | Aprobado |
| TF03 | Funcional | Ver pizarra tras registrar | Pedido con mesa, platos y estado PENDIENTE | Mesa 4, 3 platos, PENDIENTE | Aprobado |
| TF04 | Funcional | Cambiar estado a LISTO | Se refleja el nuevo estado | LISTO, también tras recargar | Aprobado |
| TI01 | Integración | Pedido registrado aparece en cocina | Visible en la pizarra | Visible | Aprobado |
| TI02 | Integración | Estado actualizado y consulta posterior | El estado se conserva | Se conserva | Aprobado |

## Requisitos para ejecutarlo en localhost

- Node.js 20 (instalado) y npm.
- Angular CLI 17 (se usará con `npx`, sin instalar nada global).
- Un navegador moderno.

## Cómo ejecutarlo

Desde la carpeta del proyecto:

```bash
npm install          # solo la primera vez: descarga las dependencias
npx ng serve         # levanta el servidor de desarrollo
```

Abre http://localhost:4200 en el navegador. Para detener el servidor, presiona `Ctrl + C`.

Otros comandos útiles:

```bash
npx ng build         # genera la versión final en dist/
npm run test:ci      # pruebas unitarias e integración, una vez, con Chrome headless
npx ng test          # pruebas en modo interactivo
```

## Publicar en GitHub Pages

El proyecto ya trae el archivo `.github/workflows/deploy-pages.yml`. Cada vez que subes cambios a la rama `main`, GitHub corre las pruebas, compila la app y la publica. Si las pruebas fallan, no se publica.

Pasos:

1. En GitHub crea un repositorio **vacío** (sin README ni .gitignore) llamado `software-restaurante`. Si usas otro nombre no pasa nada: el workflow toma el nombre del repositorio automáticamente.
2. En la carpeta del proyecto, conecta y sube el código:
   ```bash
   git remote add origin <url-del-repositorio>
   git push -u origin main
   ```
3. En GitHub entra a **Settings > Pages > Build and deployment > Source** y elige **GitHub Actions**.
4. Abre la pestaña **Actions** y espera a que el workflow termine en verde. Si ya había corrido antes de activar Pages, usa **Run workflow** para repetirlo.
5. La página queda en `https://<usuario>.github.io/<repo>/`.

> Aviso: los datos (pedidos y sesión) se guardan en el `localStorage` del navegador de cada visitante. El mozo y la cocina solo ven los mismos pedidos si usan **el mismo navegador**. Para la demostración, usa ambos roles en el mismo navegador.

## Etapas de desarrollo

1. Planificación y estructura (esta etapa).
2. Configuración inicial del proyecto Angular.
3. Diseño de interfaces con datos de demostración.
4. Lógica: modelos, servicios, sesión y roles.
5. Integración funcional.
6. Pruebas.
7. Preparación de entrega y publicación opcional en GitHub Pages.

## Docker (opcional)

El proyecto incluye un `Dockerfile` para empaquetar la aplicación con Nginx. No es necesario para ejecutar el proyecto.

```bash
docker build -t software-restaurante .
docker run -p 8080:80 software-restaurante
```

Luego abre http://localhost:8080. Con Podman se usan los mismos comandos, cambiando `docker` por `podman`.
