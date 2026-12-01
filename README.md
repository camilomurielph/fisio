# Fisio Cervical — PWA + Recordatorios por Correo

Aplicación web PWA optimizada para iPhone con tu rutina cervical completa (14 ejercicios con video local) y un módulo de **Pausas Activas** que alterna entre **Movilidad (1–5)** y **Estiramientos (10–13)** con notificaciones gratuitas por correo electrónico vía Gmail SMTP.

---

## 1. Probar en local

1. Copia `.env.example` a `.env` y configura tus variables (opcional para probar la UI; necesario para probar correos).
2. Compila el frontend e inicia el servidor:
   ```bash
   npm run build
   npm start
   ```
   O en modo desarrollo (en dos terminales):
   ```bash
   npm run dev:server
   npm run dev:client
   ```
3. Abre `http://localhost:3001` (o `http://localhost:5173` en dev).

---

## 2. Cómo configurar Gmail SMTP gratis (Contraseña de Aplicación)

1. Entra a tu cuenta de Google → **Seguridad** (`myaccount.google.com/security`).
2. Asegúrate de tener activa la **Verificación en 2 pasos**.
3. Busca **"Contraseñas de aplicaciones"** (App Passwords), crea una nueva llamada `Fisio Cervical` y copia la clave de 16 caracteres (sin espacios).
4. Úsala en `GMAIL_USER` (tu correo `@gmail.com`) y `GMAIL_APP_PASSWORD` (la clave de 16 caracteres).

---

## 3. Desplegar en Coolify desde GitHub

1. Sube este repositorio a GitHub (los 14 videos en `public/videos/` ya están incluidos para que nunca caduquen).
2. En **Coolify**, crea un nuevo recurso **Application** conectado a tu repo de GitHub y selecciona **Dockerfile** como Build Pack.
3. En **Environment Variables** agrega:
   - `PORT=3001`
   - `APP_PIN=1998` *(o el PIN que prefieras; déjalo vacío si no quieres bloqueo)*
   - `APP_URL=https://tu-subdominio.tudominio.com` *(la URL pública asignada en Coolify)*
   - `GMAIL_USER=tu_correo@gmail.com`
   - `GMAIL_APP_PASSWORD=xxxxxxxxxxxxxxxx`
   - `DATA_DIR=/app/data`
4. En **Storages / Persistent Volumes** agrega un volumen montado en `/app/data` para que tu horario y correo destino se conserven entre despliegues.
5. Haz clic en **Deploy**.

---

## 4. Instalar en iPhone (PWA)

1. Abre la URL de tu app en **Safari** desde tu iPhone.
2. Toca el botón **Compartir** (cuadrado con flecha hacia arriba).
3. Selecciona **Agregar a pantalla de inicio** (*Add to Home Screen*).
4. ¡Listo! Se abrirá en pantalla completa como una app nativa y los videos se guardarán en caché para reproducirse rápido.
