# 🚀 Guía de deploy — Sistema PAMI

Este proyecto se publica con **Firebase Hosting**. Una vez configurado, cada cambio se sube con un solo comando y el link queda fijo:

> 🔗 **https://pami-670f2.web.app**
> 🔗 **https://pami-670f2.firebaseapp.com** (link alternativo, mismo contenido)

---

## 1️⃣ Setup inicial (UNA SOLA VEZ)

### Requisitos
- Tener **Node.js** instalado → https://nodejs.org/ (cualquier versión LTS, ej. 20).
- Tener una terminal abierta en la carpeta del proyecto.

### Paso 1 — Instalar Firebase CLI
```bash
npm install -g firebase-tools
```
> En Mac/Linux puede pedir `sudo` adelante: `sudo npm install -g firebase-tools`.

### Paso 2 — Loguearte con tu cuenta de Google
```bash
firebase login
```
Se abre el navegador → elegís la cuenta de Google que es dueña del proyecto `pami-670f2` → autorizar.

### Paso 3 — Verificar que el proyecto está bien linkeado
```bash
firebase use
```
Tiene que decir: `Active Project: default (pami-670f2)`. Si no, corré:
```bash
firebase use pami-670f2
```

### Paso 4 — Publicar las reglas de la base de datos
```bash
firebase deploy --only database
```

### Paso 5 — Publicar el sitio
```bash
firebase deploy --only hosting
```

✅ Listo. Te va a imprimir:
```
Hosting URL: https://pami-670f2.web.app
```
Ese es el link permanente. Compartilo y usalo siempre.

---

## 2️⃣ Subir cambios (cada vez que actualicemos)

Cada vez que te paso archivos nuevos:

1. Reemplazás los archivos en la carpeta del proyecto.
2. Abrís terminal en esa carpeta.
3. Corrés:
```bash
firebase deploy --only hosting
```
4. Esperás ~30 segundos.
5. El link `https://pami-670f2.web.app` ya muestra lo nuevo.

**Tip:** si modificaste también las reglas (`database.rules.json`), corré sin filtro:
```bash
firebase deploy
```

---

## 3️⃣ Comandos útiles

| Comando | Qué hace |
|---|---|
| `firebase serve` | Prueba el sitio en `http://localhost:5000` antes de publicar |
| `firebase hosting:channel:deploy preview` | Sube a un link temporal de prueba sin tocar producción |
| `firebase hosting:releases:list` | Ve el historial de deploys |
| `firebase hosting:rollback` | Vuelve a la versión anterior si algo se rompe |

---

## 4️⃣ Reglas de seguridad (importante)

El archivo `database.rules.json` actual permite lectura y escritura **a cualquiera que conozca el link**.

```json
{ "rules": { ".read": true, ".write": true } }
```

Esto está bien para empezar y para uso interno. Si en algún momento querés que solo personas autorizadas puedan cargar pacientes, decímelo y agregamos:
- Login con Google (Firebase Auth), o
- Una clave compartida simple,
- Y cambiamos las reglas para exigir auth.

---

## 5️⃣ Troubleshooting

**"firebase: command not found"**
→ Falta instalar la CLI o cerrar/abrir la terminal después de instalarla.

**"Error: HTTP Error: 403, The caller does not have permission"**
→ Tu cuenta de Google no es dueña del proyecto `pami-670f2`. Logueate con la cuenta correcta (`firebase logout` y `firebase login` de nuevo).

**Deploy exitoso pero la página no actualiza**
→ Hard refresh en el navegador: `Ctrl+Shift+R` (Win) / `Cmd+Shift+R` (Mac).

**Los datos no se guardan**
→ Mirá la consola del navegador (F12). Si dice "permission denied", redeployá las reglas: `firebase deploy --only database`.
