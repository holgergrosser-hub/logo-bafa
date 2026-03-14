# LOGO BAafa – Apps Script Backend

Dieses Unterprojekt macht genau **eine** Sache:

- Du gibst eine Drive **Folder ID** an.
- Du lädst ein Logo hoch.
- Das Logo wird in **allen Google Docs** in diesem Ordner (inkl. Unterordner) an der Stelle `{{LOGO_URL}}` eingefügt.
- Das Logo wird **nicht** in Drive gespeichert.

## Apps Script Setup

1. Neues Apps Script Projekt anlegen.
2. Inhalt aus `apps-script/Code.gs` in Apps Script einfügen.
3. In **Script Properties** setzen:

- `API_TOKEN` = ein geheimes Passwort (lang + zufällig)

4. Deploy als Web App:

- **Execute as**: `Me`
- **Who has access**: `Anyone` oder `Anyone with Google Account`

5. Web App URL notieren (endet auf `/exec`).

Wichtig: Der ausführende Account muss Zugriff auf den Zielordner haben.

## Netlify Setup

In Netlify → Site settings → Environment variables setzen:

- `APPS_SCRIPT_URL` = Web App URL (…`/exec`)
- `APPS_SCRIPT_TOKEN` = exakt derselbe Wert wie `API_TOKEN`

Danach redeploy.
