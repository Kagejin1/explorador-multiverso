# Explorador del Multiverso 🌀

Explorador de personajes y ubicaciones de Rick and Morty, construido por diversión:
backend en NestJS que compone y cachea datos de la
[Rick and Morty API](https://rickandmortyapi.com), y frontend en React con estética
portal.

## Qué hace

- **Personajes**: los 826 personajes con búsqueda y filtros por estado
  (vivo / muerto / desconocido) y especie. Cada tarjeta muestra su estado con un
  punto que **pulsa si sigue vivo**.
- **Ficha de personaje**: origen, última ubicación, y primera/última aparición
  con nombre de episodio (compuesto por el backend).
- **Ubicaciones**: dimensiones y planetas con sus residentes resueltos como
  mini-tarjetas.
- **Navegación conectada**: del personaje saltas a su ubicación, de la ubicación
  a cualquiera de sus residentes — sin salir de la página.

## Por qué hay un backend

La API pública entrega los residentes de una ubicación como una lista de URLs y
los episodios de un personaje igual. La API propia resuelve esas referencias
(batch de personajes, primer/último episodio) y entrega payloads listos para
pintar, con caché en memoria de 1 hora. También convierte los 404 de "sin
resultados" en listas vacías, que es lo que un frontend quiere recibir.

```
rickmorty/
├─ api/   # NestJS · /api/characters · /api/characters/:id · /api/locations · /api/locations/:id
└─ web/   # React + Vite + TypeScript · CSS a mano
```

## Cómo correrlo

```bash
# Terminal 1 — API (puerto 3002)
cd api && npm install && npm run start:dev

# Terminal 2 — Web (puerto 5174, proxy /api → 3002)
cd web && npm install && npm run dev
```

Abrir http://localhost:5174.

## Stack

NestJS · React 18 · Vite · TypeScript · CSS puro
