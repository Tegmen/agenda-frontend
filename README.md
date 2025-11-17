# Agenda PWA Frontend

Eine Progressive Web App (PWA) für die Verwaltung von Schulagenden, Hausaufgaben und Terminen.

## Features

- ✅ **Wochenansicht** - Kalenderansicht mit Navigation (vorherige/nächste Woche, heute, Datum wählen)
- ✅ **Einträge verwalten** - Erstellen, bearbeiten und löschen von Einträgen (Hausaufgaben, Prüfungen, Ereignisse, Erinnerungen)
- ✅ **Gruppen-Filter** - Filtern von Einträgen nach Gruppen
- ✅ **Benutzerrollen** - Unterstützung für Student, Lehrer, Schulleitung und Administrator
- ✅ **Admin Panel** - Benutzer- und Gruppenverwaltung (nur für Schulleitung und Administratoren)
- ✅ **Dark/Light Mode** - Umschaltbares Theme mit automatischer Speicherung
- ✅ **Offline-Unterstützung** - Service Worker für Offline-Funktionalität mit Cache
- ✅ **Responsive Design** - Mobile-First Design, funktioniert auf Desktop und Mobile
- ✅ **PWA-Installierbar** - Kann auf Smartphones und Desktops installiert werden

## Technologie-Stack

- **Vanilla JavaScript** - Keine externen Frameworks, schnell und leichtgewichtig
- **CSS Variables** - Für einfaches Theming (Light/Dark Mode)
- **Service Worker** - Für Offline-Funktionalität und Caching
- **JWT Authentication** - Token-basierte Authentifizierung
- **REST API** - Integration mit agenda-backend

## Installation

### 1. Repository klonen

```bash
git clone <repository-url>
cd agenda-frontend
```

### 2. Icons generieren

Die App benötigt Icons in verschiedenen Größen. Erstellen Sie die Icons im Ordner `/icons/`:

Benötigte Größen:
- icon-72x72.png
- icon-96x96.png
- icon-128x128.png
- icon-144x144.png
- icon-152x152.png
- icon-192x192.png
- icon-384x384.png
- icon-512x512.png

**Tipp:** Sie können ein Tool wie [PWA Asset Generator](https://github.com/elegantapp/pwa-asset-generator) verwenden:

```bash
npx pwa-asset-generator logo.svg icons --icon-only --background "#2563eb"
```

Oder erstellen Sie ein einfaches Icon mit einem Online-Tool wie [Favicon.io](https://favicon.io/) oder [RealFaviconGenerator](https://realfavicongenerator.net/).

### 3. Backend-API konfigurieren

Die API-URL ist in `/js/api.js` konfiguriert:

```javascript
const API_BASE_URL = 'https://api.xn--brndli-cua.org/api';
```

Ändern Sie diese URL bei Bedarf für Ihre Umgebung.

### 4. Webserver starten

Die App benötigt einen Webserver. Einige Optionen:

**Mit Python:**
```bash
python3 -m http.server 8000
```

**Mit Node.js (http-server):**
```bash
npx http-server -p 8000
```

**Mit PHP:**
```bash
php -S localhost:8000
```

Öffnen Sie dann `http://localhost:8000` in Ihrem Browser.

### 5. HTTPS für PWA (Produktion)

Für die PWA-Installation und volle Service Worker-Funktionalität wird HTTPS benötigt. Optionen:

- **Nginx/Apache** mit Let's Encrypt SSL-Zertifikat
- **Cloudflare** für automatisches HTTPS
- **GitHub Pages** oder **Netlify** für kostenloses Hosting mit HTTPS

## Ordnerstruktur

```
agenda-frontend/
├── index.html              # Hauptseite (Kalenderansicht)
├── login.html              # Login-Seite
├── admin.html              # Admin Panel
├── manifest.json           # PWA Manifest
├── service-worker.js       # Service Worker für Offline-Support
├── css/
│   └── styles.css         # Alle Styles mit Theme-Variablen
├── js/
│   ├── api.js             # API-Kommunikation
│   ├── auth.js            # Authentifizierung
│   ├── app.js             # Haupt-App-Logik
│   └── admin.js           # Admin Panel-Logik
├── icons/                 # PWA Icons (zu erstellen)
│   ├── icon-72x72.png
│   ├── icon-96x96.png
│   └── ...
└── README.md              # Diese Datei
```

## Verwendung

### Login

1. Öffnen Sie die App in Ihrem Browser
2. Geben Sie Benutzername und Passwort ein
3. Sie werden zur Kalenderansicht weitergeleitet

### Kalenderansicht

- **Woche navigieren:** Verwenden Sie die Buttons "Zurück", "Heute" und "Vor"
- **Datum wählen:** Klicken Sie auf "Datum wählen" für einen Datepicker
- **Gruppen filtern:** Klicken Sie auf Gruppen-Chips zum Ein-/Ausblenden
- **Eintrag erstellen:** Klicken Sie auf "+ Eintrag" unter einem Tag
- **Eintrag bearbeiten:** Klicken Sie auf einen Eintrag

### Admin Panel

Nur für Benutzer mit Rolle PRINCIPAL oder ADMIN:

1. Klicken Sie auf "Admin" im Header
2. **Benutzerverwaltung:** Benutzer erstellen, bearbeiten, löschen (nur ADMIN)
3. **Gruppenverwaltung:** Gruppen erstellen, bearbeiten, löschen
4. **Mitglieder verwalten:** Benutzer zu Gruppen hinzufügen/entfernen

### Dark Mode

Klicken Sie auf das 🌙/☀️ Icon im Header zum Umschalten.

### Offline-Nutzung

Die App funktioniert offline mit gecachten Daten. Ein Hinweis wird angezeigt, wenn Sie offline sind.

## API-Dokumentation

Die App kommuniziert mit der Backend-API. Siehe [API-Dokumentation](https://github.com/Tegmen/agenda-backend) für Details.

### Wichtige Endpoints:

- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Aktueller Benutzer
- `GET /api/entries/week/:year/:week` - Einträge für Woche
- `POST /api/entries` - Eintrag erstellen
- `PUT /api/entries/:id` - Eintrag bearbeiten
- `DELETE /api/entries/:id` - Eintrag löschen
- `GET /api/groups` - Gruppen abrufen
- `GET /api/users` - Benutzer abrufen (PRINCIPAL/ADMIN)

## Browser-Kompatibilität

- ✅ Chrome/Edge (empfohlen)
- ✅ Firefox
- ✅ Safari (iOS/macOS)
- ✅ Samsung Internet
- ⚠️ IE11 wird nicht unterstützt

## Entwicklung

### Theme-Variablen

Alle Farben sind als CSS-Variablen in `css/styles.css` definiert:

```css
:root {
  --primary: #2563eb;
  --homework: #3b82f6;
  --exam: #ef4444;
  /* ... */
}
```

### Neue Entry-Typen hinzufügen

1. Fügen Sie die Farbe in `css/styles.css` hinzu
2. Aktualisieren Sie `getEntryTypeLabel()` in `js/api.js`
3. Fügen Sie die Option in `index.html` (entryType select) hinzu

### Service Worker Updates

Nach Änderungen am Service Worker oder gecachten Dateien:

1. Erhöhen Sie die `CACHE_NAME` Version in `service-worker.js`
2. Benutzer müssen die Seite neu laden

## Deployment

### GitHub Pages

1. Push zu GitHub Repository
2. Aktivieren Sie GitHub Pages in Repository Settings
3. Wählen Sie Branch (main) und Root-Verzeichnis

### Netlify

1. Verbinden Sie GitHub Repository
2. Build Command: (leer lassen)
3. Publish Directory: `/`
4. Deploy!

### Eigener Server

1. Kopieren Sie alle Dateien auf den Server
2. Konfigurieren Sie HTTPS (Let's Encrypt)
3. Stellen Sie sicher, dass alle Dateien serviert werden

## Troubleshooting

### Service Worker funktioniert nicht

- Überprüfen Sie, ob HTTPS aktiviert ist (außer localhost)
- Öffnen Sie DevTools → Application → Service Workers
- Klicken Sie auf "Unregister" und laden Sie die Seite neu

### Icons werden nicht angezeigt

- Erstellen Sie die Icon-Dateien im `/icons/` Ordner
- Verwenden Sie das richtige Format (PNG)
- Überprüfen Sie die Größen in `manifest.json`

### Offline-Modus funktioniert nicht

- Service Worker muss registriert sein
- Öffnen Sie die App mindestens einmal online
- Überprüfen Sie DevTools → Application → Cache Storage

### Login funktioniert nicht

- Überprüfen Sie die API-URL in `js/api.js`
- Überprüfen Sie CORS-Einstellungen im Backend
- Öffnen Sie DevTools → Network für Fehlerdetails

## Lizenz

[Lizenz hier einfügen]

## Support

Bei Problemen öffnen Sie ein Issue im GitHub Repository.
