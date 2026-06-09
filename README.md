# Toolbox Challenge — Fullstack MERN

Aplicación fullstack compuesta por una API REST en Node.js + Express y un frontend en React + React Bootstrap. La API consume un servicio externo, procesa archivos CSV y expone la información formateada. El frontend consume la API y la muestra en una tabla con filtro por archivo.

---

## Estructura del proyecto

```
toolbox-challenge/
├── api/          → Node.js + Express (puerto 3001)
└── frontend/     → React + Webpack (puerto 3000)
```

---

## Requisitos

- Node.js >= 14 (API)
- Node.js >= 16 (Frontend)
- npm

---

## API

### Instalación y arranque

```bash
cd api
npm install
npm start
```

El servidor queda corriendo en `http://localhost:3001`.

### Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/files/data` | Devuelve todos los archivos con sus líneas válidas |
| GET | `/files/data?fileName=test2.csv` | Filtra por nombre de archivo exacto |
| GET | `/files/list` | Lista los archivos disponibles en el API externo |

### Ejemplo de respuesta — `GET /files/data`

```json
[
  {
    "file": "test2.csv",
    "lines": [
      {
        "text": "vK",
        "number": 507645,
        "hex": "09f79d86a55c1dede3f23d97f7421ea0"
      }
    ]
  }
]
```

### Tests

```bash
cd api
npm test
```

Usa **Mocha + Chai + Sinon**. Los tests mockean axios para no depender del API externo.

```
7 passing
  getFileList
    ✔ debe retornar la lista de archivos del API externo
    ✔ debe propagar el error si el API externo falla
  getFilesData
    ✔ debe retornar datos formateados correctamente de archivos válidos
    ✔ debe descartar líneas con datos incompletos o inválidos
    ✔ debe ignorar archivos que fallan al descargarse
    ✔ debe filtrar por fileName cuando se pasa el parámetro
    ✔ debe retornar array vacío si todos los archivos fallan
```

### Lógica de validación de CSV

Una línea se descarta si:
- No tiene exactamente 4 columnas
- Algún campo está vacío
- El campo `hex` no tiene 32 caracteres
- El campo `number` no es un número válido

Los archivos que fallan al descargarse se ignoran sin interrumpir el resto.

---

## Frontend

### Instalación y arranque

> Asegurate de tener la API corriendo en el puerto 3001 antes de levantar el frontend.

```bash
cd frontend
npm install
npm start
```

La app queda disponible en `http://localhost:3000`.

El Webpack Dev Server tiene configurado un proxy que redirige `/files/*` → `http://localhost:3001`, por lo que no hay configuración adicional de CORS ni URLs.

### Tests

```bash
cd frontend
npm test
```

Usa **Jest + React Testing Library**. Los tests mockean `fetch` para no depender de la API.

```
4 passing
  FilesTable
    ✔ muestra spinner mientras carga
    ✔ muestra los datos en la tabla cuando la carga es exitosa
    ✔ muestra mensaje de error si la llamada falla
    ✔ muestra los headers de la tabla correctamente
```

### Stack del frontend

| Herramienta | Uso |
|-------------|-----|
| React 18 | UI con componentes funcionales y hooks |
| React Bootstrap | Componentes visuales (Navbar, Table, Spinner, Form) |
| Redux Toolkit | Estado global (datos, estado de carga, filtro) |
| Webpack 5 | Bundler con babel-loader y webpack-dev-server |
| Babel | Transpilación de JSX y ES6+ |
| Jest + RTL | Tests unitarios de componentes |

---

## Puntos opcionales implementados

- `GET /files/list` — lista los archivos disponibles
- `GET /files/data?fileName=` — filtro por nombre de archivo
- StandardJS en el API (`npm run lint`)
- Redux para manejo de estado global en el frontend
- Tests unitarios con Jest en el frontend
- Filtro por fileName en la UI conectado al queryparam del API

---

## API Externo

Documentación: [https://echo-serv.tbxnet.com/explorer/#/Secret](https://echo-serv.tbxnet.com/explorer/#/Secret)

API Key: `Bearer aSuperSecretKey`
