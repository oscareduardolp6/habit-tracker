# CLAUDE.md

App personal de hábitos (reemplazo de Loop Habit Tracker), UI en español (MX). React 18 + TypeScript + Tailwind + zustand, PWA con vite-plugin-pwa, backend = Firebase (Auth con Google + Firestore) en el proyecto `hilo-finanzas`. Sin servidor propio y **sin fp-ts**.

Comandos: `npm test`, `npm run typecheck`, `npm run build`. Al cambiar comportamiento, actualiza o agrega el test correspondiente.

## Arquitectura

Feature-first; dentro de cada feature, capas:

```
src/app/          composition root (dependencies.ts), store/, auth, router, shell de UI
src/shared/       domain/ · infrastructure/ · ui/      ← lo importa cualquiera
src/features/<f>/ domain/ · application/ · infrastructure/ · store/ · ui/{components,containers}
```

Features: `habits`, `entries` (registros, puntuación, rachas), `today` (lista principal), `detail`, `settings` (respaldo y preferencias), `loop-import`.

Reglas:

1. **Dirección de dependencias:** `ui → store → application → domain`. Una feature puede importar el `domain/` de otra, nunca su `ui/` (el shell compone: ver `importSection` en `AppShell`). `shared/` no importa nada de `features/`.
2. **Un caso de uso = un archivo en `application/`**, `async (deps, ...args) => Promise<A>` que lanza si falla.
3. Solo los **slices** (`features/<f>/store/`) llaman casos de uso y atrapan errores (`get().report`). Ningún componente los llama.
4. **Funciones, no clases.** Los repositorios son records de funciones (puertos en `domain/ports.ts`): Firestore, `localStorage` (demo) y en memoria (`src/test/in-memory.ts`).
5. `ui/components/` reciben props; `ui/containers/` leen el store. Los selectores de zustand devuelven referencias estables.

## Decisiones que no son obvias

- **Fechas = `YYYY-MM-DD` local** (`DateKey`). "Hoy" es `toDayKey(clock(), dayStartHour)`.
- **Valores de un registro** (`entries/domain/entry.ts`): sí/no usa `NO=0`, `YES=2`, `SKIP=3` como Loop; cantidad guarda la cantidad real, así que omitir es `NUMERIC_SKIP=-2`. `UNKNOWN=-1` solo existe para una nota sin dato.
- **`YES_AUTO` se calcula, nunca se guarda** (`auto-yes.ts`).
- **Puntuación y rachas** son un port de `uhabits-core` y coinciden con los `Scores.csv` de Loop. Si tocas `scores.ts` o `auto-yes.ts`, compara contra un export real descomprimido: `LOOP_EXPORT_DIR=<carpeta> npm test`. Los fixtures del repo son datos inventados (es público): no subas un export real. Diferencias con Loop: omitir un día de cantidad no rompe la racha, y las rachas se cortan en hoy.
- **Firestore:** `habits/{uid}/habits/{id}`, `habits/{uid}/entries/{habitId}_{YYYY}` (mapa `days`) y `habits/{uid}/meta/settings`. Un día se escribe con `mergeFields` para reemplazar su registro completo.
- **`firestore.rules` es la unión de Hilo + tareas + hábitos.** Debe ser igual a la de `my-todo-list`; publicar una parcial deja apps sin acceso.
- **Las escrituras no se esperan para pintar:** sin conexión las promesas de Firestore no resuelven, pero el listener ya refleja el cambio.
- **Restaurar e importar escriben primero y borran después** (`import-backup.ts`).
- **Sin sesión = modo demo** (`createDemoDeps`, llaves `habits.demo.*`). Lo del demo no se migra a la cuenta.
- **Color:** se guarda el del tema claro de Loop y se pinta el del oscuro (`displayColor`). Las utilidades de Tailwind con opacidad no funcionan sobre variables CSS.
