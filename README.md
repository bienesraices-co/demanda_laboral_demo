# Demanda laboral demo

Aplicación interactiva y estática que muestra el flujo de trabajo de un caso laboral en un bufete digital. No requiere backend, API keys ni variables de entorno.

## Requisitos

- Node.js 20.19 o posterior
- Bun 1.4 o posterior para instalar las dependencias desde el lockfile incluido

## Desarrollo local

```sh
bun install --frozen-lockfile
bun run dev
```

La aplicación estará disponible en `http://localhost:3000`.

## Comprobaciones y build

```sh
bun run lint
bun run build
```

El build de producción se genera en `dist/`.

## Despliegue en Vercel

Importa este repositorio en Vercel y usa el preset **Vite**, con el directorio raíz `./`. El comando de build es `bun run build` y el directorio de salida es `dist`. No configures variables de entorno.
