# Hábitos

App de hábitos al estilo Loop, instalable como PWA, con los datos en Firebase.

## Desarrollo

```
npm install
npm run dev
npm test
npm run build
```

La configuración de Firebase va en `.env.local` (ver `.env.example`). Sin iniciar sesión, la app funciona en modo demo y guarda solo en el navegador.

## Publicar

1. **Reglas de Firestore** (antes de iniciar sesión por primera vez): `firebase deploy --only firestore:rules`. El archivo incluye las reglas de las tres apps que comparten el proyecto.
2. **GitHub Pages:** subir el repo, crear los secrets `VITE_FIREBASE_*` y activar Pages con «GitHub Actions» como fuente.
3. En Firebase Auth, el dominio de Pages debe estar en los dominios autorizados.

## Migrar desde Loop

En Loop, exporta como CSV. En la app, inicia sesión y ve a **Ajustes → Importar desde Loop**.
