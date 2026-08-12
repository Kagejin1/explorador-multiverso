<div align="center">

# Explorador del Multiverso

**Navegador de personajes y dimensiones de Rick and Morty, con backend propio que resuelve referencias y cachea.**

[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-3da639?style=for-the-badge)](LICENSE)

![Grilla de personajes](docs/personajes.png)

</div>

---

## Sobre el proyecto

La API pública de Rick and Morty entrega sus relaciones como **listas de URLs**:
los residentes de un planeta son 27 enlaces, los episodios de un personaje son 51
enlaces. Un frontend que consuma eso directamente termina haciendo decenas de
peticiones para pintar una sola pantalla.

Este proyecto pone una **API intermedia (patrón BFF)** que resuelve esas
referencias —agrupándolas en peticiones por lote—, las cachea y entrega objetos
listos para renderizar. El resultado es un **grafo navegable**: del personaje
saltas a su dimensión, y de la dimensión a cualquiera de sus habitantes.

## Características

- **826 personajes** con búsqueda y paginación incremental.
- **Filtros por estado** (vivo / muerto / desconocido) y por especie.
- **Indicador de estado animado** — el punto **late** si el personaje sigue vivo 💚
- **126 ubicaciones** con su tipo, dimensión y número de habitantes.
- **Panel de dimensión** que resuelve a sus residentes como mini-tarjetas con foto y estado.
- **Navegación conectada** — personaje → su origen → otro residente → su dimensión, sin recargar.
- **Primera y última aparición** de cada personaje, con código y nombre del episodio.
- **Estética portal** con paleta verde ácida y detalles animados.

<div align="center">

| Ficha de personaje | Dimensión y sus residentes |
|---|---|
| ![Detalle de Rick Sanchez](docs/personaje.png) | ![Earth C-137 y sus residentes](docs/ubicacion.png) |

</div>

## Arquitectura

```
rickmorty/
├─ api/                     # Backend — NestJS
│  └─ src/
│     ├─ main.ts            # Bootstrap, CORS y prefijo /api
│     └─ multiverse/
│        ├─ multiverse.controller.ts   # Rutas y validación de query params
│        ├─ multiverse.service.ts      # Resolución de referencias, lotes y caché
│        └─ multiverse.module.ts
│
├─ web/                     # Frontend — React + Vite
│  └─ src/
│     ├─ App.tsx            # Pestañas, filtros, paginación y orquestación de paneles
│     ├─ api.ts             # Cliente HTTP tipado
│     ├─ types.ts           # Tipos compartidos, colores y traducciones
│     ├─ styles.css         # Estilos a mano, sin framework de UI
│     └─ components/
│        ├─ CharacterCard.tsx
│        ├─ CharacterDetailPanel.tsx
│        └─ LocationDetailPanel.tsx
│
└─ docs/                    # Capturas
```

### Decisiones técnicas

| Decisión | Por qué |
|---|---|
| **Backend intermedio (BFF)** | La API pública devuelve relaciones como URLs sueltas. El backend las resuelve para que el frontend no dispare 27 peticiones por pantalla. |
| **Peticiones por lote** | La API acepta `/character/1,2,3`. Los residentes de una dimensión se traen en **una sola llamada** en vez de una por persona. |
| **Tope de 30 residentes** | Algunas dimensiones tienen cientos de habitantes. Se limita la respuesta y se informa el total real (`residentCount` vs `shownResidents`). |
| **404 traducido a lista vacía** | La API responde `404` cuando un filtro no encuentra nada. El backend lo convierte en `{ items: [] }`, que es lo que un frontend espera. |
| **Caché en memoria de 1 hora** | Los datos de una serie terminada no cambian. Evita tráfico repetido y hace instantánea la navegación entre paneles. |
| **Contador de peticiones (`requestSeq`)** | Evita que una respuesta lenta de un filtro anterior sobreescriba los resultados del filtro actual. |

## API

Base: `http://localhost:3002/api`

### `GET /characters`

| Parámetro | Tipo | Por defecto | Descripción |
|---|---|---|---|
| `page` | number | `1` | Página (20 por página) |
| `name` | string | — | Nombre parcial |
| `status` | string | — | `alive`, `dead` o `unknown` |
| `species` | string | — | `Human`, `Alien`, `Robot`, … |
| `gender` | string | — | `male`, `female`, `genderless`, `unknown` |

```bash
curl "http://localhost:3002/api/characters?name=rick&status=alive"
```

```json
{
  "count": 29,
  "pages": 2,
  "items": [
    {
      "id": 1,
      "name": "Rick Sanchez",
      "status": "Alive",
      "species": "Human",
      "gender": "Male",
      "image": "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
      "locationId": 3,
      "locationName": "Citadel of Ricks",
      "episodeCount": 51
    }
  ]
}
```

### `GET /characters/:id`

Ficha completa: añade `originId`, `originName`, y la **primera y última aparición**
resueltas con código y nombre de episodio.

### `GET /locations`

Listado paginado de dimensiones, con filtro opcional `name`.

### `GET /locations/:id`

Dimensión con sus **residentes ya resueltos** (foto, especie y estado de cada uno).

```bash
curl "http://localhost:3002/api/locations/1"
```

## Puesta en marcha

**Requisitos:** Node.js 18 o superior (usa el `fetch` nativo).

```bash
git clone https://github.com/Kagejin1/explorador-multiverso.git
cd explorador-multiverso
```

**Terminal 1 — API** (puerto `3002`):

```bash
cd api && npm install && npm run start:dev
```

**Terminal 2 — Web** (puerto `5174`, con proxy de `/api` hacia el `3002`):

```bash
cd web && npm install && npm run dev
```

Abrir **http://localhost:5174**.

## Posibles mejoras

- [ ] Tercera pestaña con los 51 episodios y su elenco
- [ ] Filtro por dimensión
- [ ] Botón de personaje aleatorio con animación de portal
- [ ] Favoritos persistidos en `localStorage`

## Créditos

Datos e imágenes proporcionados por la
[Rick and Morty API](https://rickandmortyapi.com), un proyecto gratuito y de
código abierto. Rick and Morty es propiedad de Adult Swim; este proyecto es
únicamente educativo y sin fines comerciales.

## Licencia

Distribuido bajo licencia MIT. Ver [`LICENSE`](LICENSE).

## Autor

**Williams Rogel Vera** — Desarrollador Backend / FullStack
[GitHub](https://github.com/Kagejin1) · wrogel.dev@gmail.com
