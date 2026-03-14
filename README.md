# LOGO BAafa

Eigenständiges Mini‑Projekt (GitHub + Netlify), nur für das **Einfügen eines Logos** in Google Docs.

## Struktur

- `frontend/` → statische Seite
- `netlify/functions/` → Proxy Function
- `apps-script/` → Apps Script Backend (zum Copy&Paste)

## Netlify Deploy

In Netlify beim Anlegen der Site:

- **Base directory**: `LOGO BAafa`
- **Build command**: leer
- **Publish directory**: `frontend`

Environment variables:

- `APPS_SCRIPT_URL`
- `APPS_SCRIPT_TOKEN`

Die genaue Backend-Konfiguration steht in `apps-script/README.md`.
