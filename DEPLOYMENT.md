# 🚀 Deployment Guide - TLC Tilt Guardian

## Production Build

### Step 1: Build the Application

```bash
# Install dependencies (if not already done)
npm install

# Create production build
npm run build
```

This creates an optimized production build in the `dist/` folder.

### Step 2: Test Production Build Locally

```bash
npm run preview
```

Visit `http://localhost:4173` to test the production build.

## Deployment Options

### Option 1: Netlify (Recommended - Easy)

1. **Install Netlify CLI**:
   ```bash
   npm install -g netlify-cli
   ```

2. **Deploy**:
   ```bash
   netlify deploy --prod
   ```

3. **Follow prompts**:
   - Create new site or link existing
   - Build directory: `dist`
   - Publish directory: `dist`

This repository includes `netlify.toml`, so Netlify will use the correct build command and SPA redirect settings automatically.

**Important**: Netlify automatically provides HTTPS (required for Web Serial API).

### Option 2: Vercel

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Deploy**:
   ```bash
   vercel --prod
   ```

3. Vercel auto-detects Vite configuration.

This repository includes `vercel.json`, so Vercel will use `npm run build` and serve `dist` with SPA routing.

### Option 3: GitHub Pages

1. Push the repository to GitHub.
2. Open **Settings > Pages**.
3. Set **Build and deployment > Source** to **GitHub Actions**.
4. Push to the `main` branch.

The included `.github/workflows/deploy-github-pages.yml` workflow builds and deploys the project automatically. It also sets the repository-name base path for Vite.

**Note**: GitHub Pages uses HTTPS by default.

### Option 4: Local Server (Development/Testing)

For local network access with HTTPS:

1. **Install serve**:
   ```bash
   npm install -g serve
   ```

2. **Serve with HTTPS**:
   ```bash
   serve -s dist --ssl-cert ./cert.pem --ssl-key ./key.pem
   ```

3. **Generate self-signed certificate** (if needed):
   ```bash
   # Windows PowerShell
   New-SelfSignedCertificate -DnsName "localhost" -CertStoreLocation "cert:\LocalMachine\My"
   
   # Or use OpenSSL
   openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
   ```

## HTTPS Requirements

⚠️ **Critical**: Web Serial API requires HTTPS in production (except `localhost`).

### Why HTTPS?
- Web Serial API is a powerful feature
- Browsers restrict it to secure contexts
- `localhost` is exempt (for development)
- Production must use HTTPS

### Solutions:
1. Use platforms with built-in HTTPS (Netlify, Vercel, GitHub Pages)
2. Configure HTTPS on your server
3. Use reverse proxy (nginx, Apache) with SSL certificate

## Environment Variables

Create `.env.production` for production settings:

```env
VITE_APP_NAME=TLC Tilt Guardian
VITE_API_URL=https://your-api-url.com
VITE_VERSION=1.0.0
```

Access in code:
```javascript
const apiUrl = import.meta.env.VITE_API_URL;
```

## Optimization Checklist

Before deploying:

- [ ] Run `npm run build` successfully
- [ ] Test production build locally (`npm run preview`)
- [ ] Verify HTTPS is configured
- [ ] Check all assets load correctly
- [ ] Test Arduino connection in production
- [ ] Verify responsive design on mobile
- [ ] Test in Chrome, Edge, and Opera
- [ ] Check browser console for errors
- [ ] Verify safety features work
- [ ] Test emergency stop functionality

## Performance Optimization

### Already Included:
- ✅ Vite's automatic code splitting
- ✅ Tree shaking for smaller bundles
- ✅ CSS purging via Tailwind
- ✅ Minification in production
- ✅ Asset optimization

### Additional Optimizations:
1. **Enable gzip compression** (most hosts do this automatically)
2. **Use CDN** for static assets
3. **Add service worker** for offline support (optional)
4. **Enable caching** headers

## Monitoring & Analytics

### Add Error Tracking (Optional):

1. **Sentry**:
   ```bash
   npm install @sentry/react
   ```

2. **Setup in main.jsx**:
   ```javascript
   import * as Sentry from "@sentry/react";
   
   Sentry.init({
     dsn: "YOUR_SENTRY_DSN",
     environment: "production"
   });
   ```

### Add Analytics (Optional):

1. **Google Analytics**:
   ```bash
   npm install react-ga4
   ```

2. **Initialize**:
   ```javascript
   import ReactGA from "react-ga4";
   ReactGA.initialize("YOUR_GA_ID");
   ```

## Security Considerations

### Production Security:
1. **HTTPS Only**: Never deploy without HTTPS
2. **Input Validation**: All angle inputs are validated
3. **Safety Limits**: Enforced in code and settings
4. **Connection Security**: Web Serial API is secure by default

### Recommended Headers:
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
```

Most platforms (Netlify, Vercel) add these automatically.

## Troubleshooting Production

### "Web Serial API not available"
- ✅ Ensure site uses HTTPS
- ✅ Verify using supported browser
- ✅ Check browser security settings

### Assets not loading
- ✅ Check `base` path in vite.config.js
- ✅ Verify all assets in `dist/` folder
- ✅ Check browser console for 404 errors

### Arduino connection fails in production
- ✅ HTTPS is required (check URL bar for lock icon)
- ✅ User must grant permission each session
- ✅ Check browser console for errors

## Post-Deployment Testing

1. **Connection Test**:
   - Connect Arduino via USB
   - Click "Connect Arduino"
   - Verify data flows correctly

2. **Feature Test**:
   - Test manual control
   - Verify charts update
   - Check digital twin animation
   - Test emergency stop

3. **Cross-Browser Test**:
   - Chrome (primary)
   - Edge
   - Opera

4. **Mobile Test**:
   - Responsive layout works
   - Touch controls functional
   - Charts render correctly

## Updating the Application

### Update Process:
```bash
# Make changes
git add .
git commit -m "Update: description"

# Rebuild
npm run build

# Redeploy
netlify deploy --prod
# or
vercel --prod
# or
npm run deploy
```

### Version Management:
- Update version in `package.json`
- Tag releases in git: `git tag v1.0.1`
- Keep changelog updated

## Backup & Recovery

### What to Backup:
1. Source code (use Git)
2. Configuration files
3. Environment variables
4. User settings (localStorage)

### Recovery:
```bash
# Clone repository
git clone <your-repo-url>

# Install dependencies
npm install

# Rebuild and deploy
npm run build
netlify deploy --prod
```

## Support & Maintenance

### Regular Maintenance:
1. Update dependencies monthly
2. Test with latest browser versions
3. Monitor error logs
4. Backup data regularly
5. Update documentation

### Dependency Updates:
```bash
# Check for updates
npm outdated

# Update all dependencies
npm update

# Update to latest (carefully)
npx npm-check-updates -u
npm install
```

## Production Checklist

Final checklist before going live:

- [ ] Production build completes without errors
- [ ] HTTPS is configured and working
- [ ] All features tested in production environment
- [ ] Error tracking configured
- [ ] Analytics configured (if desired)
- [ ] Documentation is up to date
- [ ] Team trained on system operation
- [ ] Emergency procedures documented
- [ ] Backup plan in place
- [ ] Support contact information available

---

## Quick Deploy Commands

### Netlify:
```bash
npm run build && netlify deploy --prod
```

### Vercel:
```bash
npm run build && vercel --prod
```

### GitHub Pages:
```bash
npm run deploy
```

---

**Your TLC Tilt Guardian is ready for production! 🚀**

For issues, check browser console and verify HTTPS is enabled.
