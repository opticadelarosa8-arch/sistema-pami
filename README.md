# Sistema PAMI — Guía de despliegue

Este proyecto es una página HTML estática + Firebase Firestore. **No requiere build** — los archivos se suben tal cual a cualquier hosting estático (Vercel, Netlify, GitHub Pages, Firebase Hosting…).

## 1 · Crear Realtime Database y configurar reglas

En [console.firebase.google.com](https://console.firebase.google.com) → proyecto `pami-670f2` → **Build → Realtime Database → Create Database**.

- **Ubicación:** United States (us-central1) — es la default y la URL queda `pami-670f2-default-rtdb.firebaseio.com`.
- **Reglas:** elegir **modo de prueba** (test mode).

Luego, pestaña **Rules**, pegá:

```
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

Click **Publicar**. (Esto deja la base abierta — funciona, pero cualquiera con la URL puede leer/escribir. Para producción real, agregar PIN o auth.)

> Si elegiste otra región (Europe, Asia), la URL es distinta: `https://pami-670f2-default-rtdb.<region>.firebasedatabase.app`. Avisame si fue así y actualizo `src/firebase.js`.

## 2 · Subir el código a GitHub

1. Crear cuenta en [github.com](https://github.com) si no tenés.
2. **New repository** → nombre `sistema-pami` → **Private** → Create.
3. Bajar el .zip del proyecto (botón **Download** en este sandbox) y descomprimir.
4. En la página del repo recién creado, click **uploading an existing file** y arrastrar **toda la carpeta** del proyecto. Commit.

> Alternativa por terminal:
> ```bash
> cd sistema-pami
> git init
> git add .
> git commit -m "primer deploy"
> git remote add origin https://github.com/TU-USUARIO/sistema-pami.git
> git push -u origin main
> ```

## 3 · Deploy en Vercel (URL fija)

1. Ir a [vercel.com](https://vercel.com) → **Sign up with GitHub**.
2. **Add New… → Project** → seleccionar el repo `sistema-pami` → **Import**.
3. **Framework Preset:** *Other* (es HTML puro).
4. Dejar **Build Command** y **Output Directory** vacíos.
5. Click **Deploy**.

En ~30 segundos te da la URL fija, algo como:
```
https://sistema-pami.vercel.app
```

Esa URL es la que abren las dos ópticas. Cualquier `git push` redeploya solo.

## 4 · Primera carga de datos

Abrir la URL → engranaje de **Tweaks** (esquina inf-derecha) → **Acciones** → **Cargar datos demo en Firestore**.
Para empezar de cero: dejar vacío y cargar pacientes uno por uno.

## 5 · Cómo se usa día a día

- Las dos ópticas abren la misma URL en sus PC.
- Cualquier ABM se ve en tiempo real en la otra.
- Solo OPTICBANDA puede generar los PDFs y vaciar el lote (al cerrar el mes).

## Estructura del proyecto

```
index.html               ← punto de entrada
src/
  firebase.js            ← inicialización + helpers Firestore
  app.jsx                ← componente principal
  data.js                ← datos demo y utilidades
  add-patient.jsx        ← modal alta/edición
  pdf-preview.jsx        ← modal de preview de PDFs
  styles.css             ← design system
tweaks-panel.jsx         ← panel de Tweaks
```
