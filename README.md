# Tracker de Ahorro Personal

App React + Vite para seguimiento del plan de reposición de ahorros Jul 2026 – Mar 2027.

## Desarrollo local

```bash
npm install
npm run dev
```

## Build para producción

```bash
npm run build
npm run preview
```

## Deploy en GitHub Pages

1. Instala gh-pages:
```bash
npm install gh-pages --save-dev
```

2. Agrega en `package.json` > `scripts`:
```json
"predeploy": "npm run build",
"deploy": "gh-pages -d dist"
```

3. Agrega en `vite.config.js`:
```js
base: '/tracker-ahorro/'  // nombre de tu repo
```

4. Deploy:
```bash
npm run deploy
```

## Instalar como app en el celular

Abre la URL en Safari (iOS) o Chrome (Android) y usa "Agregar a pantalla de inicio".
