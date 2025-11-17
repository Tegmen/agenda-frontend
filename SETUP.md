# Quick Setup Guide

## 1. Generate PWA Icons

The app needs icons for PWA functionality. Here are several methods to create them:

### Method 1: Using Online Tools (Easiest)

1. Open [RealFaviconGenerator](https://realfavicongenerator.net/)
2. Upload the `logo.svg` file
3. Download the generated icons
4. Extract and copy the PNG files to the `/icons/` folder
5. Rename them to match:
   - icon-72x72.png
   - icon-96x96.png
   - icon-128x128.png
   - icon-144x144.png
   - icon-152x152.png
   - icon-192x192.png
   - icon-384x384.png
   - icon-512x512.png

### Method 2: Using Command Line (Requires ImageMagick)

If you have ImageMagick installed:

```bash
# Install ImageMagick first if needed
# Ubuntu/Debian: sudo apt-get install imagemagick
# macOS: brew install imagemagick

# Generate icons
for size in 72 96 128 144 152 192 384 512; do
  convert logo.svg -resize ${size}x${size} icons/icon-${size}x${size}.png
done
```

### Method 3: Using Figma/Photoshop

1. Open `logo.svg` in Figma or Photoshop
2. Export as PNG at each required size
3. Save to `/icons/` folder with correct names

### Method 4: Skip Icons (Development Only)

For testing, you can temporarily modify `manifest.json` to remove the icons array, but the PWA won't be fully installable.

## 2. Start the Server

```bash
# Using Node.js http-server
npm run serve

# Or using Python
python3 -m http.server 8000

# Or using PHP
php -S localhost:8000
```

## 3. Open in Browser

Navigate to `http://localhost:8000`

Default login credentials depend on your backend setup. Check with your backend admin for initial credentials.

## 4. Install as PWA

### Desktop (Chrome/Edge):
1. Open the app in Chrome or Edge
2. Click the install icon in the address bar (or ⋮ menu → Install Agenda App)
3. Click "Install"

### Mobile (Chrome):
1. Open the app in Chrome
2. Tap the menu (⋮)
3. Tap "Add to Home screen"
4. Tap "Add"

### iOS (Safari):
1. Open the app in Safari
2. Tap the Share button
3. Tap "Add to Home Screen"
4. Tap "Add"

Note: iOS has limited PWA support. Some features may not work as expected.

## 5. Configure for Production

1. Update API URL in `/js/api.js` if needed
2. Generate proper icons
3. Deploy to a server with HTTPS
4. Update `manifest.json` with your domain
5. Test service worker caching

## Troubleshooting

### Icons not showing
- Make sure all icon files exist in `/icons/` folder
- Check browser console for 404 errors
- Clear browser cache and reload

### Service Worker not registering
- Requires HTTPS (except on localhost)
- Check browser console for errors
- Try in Chrome DevTools → Application → Service Workers

### Can't install as PWA
- Requires HTTPS
- Requires valid manifest.json
- Requires valid icons
- Must be served over HTTPS (except localhost)

### Offline mode not working
- Service worker must be registered first
- Visit the app online at least once
- Check Application → Cache Storage in DevTools

## Next Steps

- Customize the theme colors in `/css/styles.css`
- Configure your backend API
- Add your school logo as the icon source
- Deploy to production with HTTPS
