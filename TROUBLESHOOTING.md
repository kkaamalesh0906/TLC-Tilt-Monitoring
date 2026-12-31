# 🔧 Troubleshooting Guide

Complete solutions for common issues with the TLC Tilt Guardian Dashboard.

## 🔍 Quick Diagnosis

Use this flowchart to identify your issue:

```
Is the server starting?
├─ NO  → See "Server Won't Start"
└─ YES → Is the UI loading?
         ├─ NO  → See "UI Issues"
         └─ YES → Can you connect to Arduino?
                  ├─ NO  → See "Connection Issues"
                  └─ YES → Is data flowing?
                           ├─ NO  → See "Data Issues"
                           └─ YES → Are features working?
                                    ├─ NO  → See "Feature Issues"
                                    └─ YES → System OK! ✅
```

---

## 📦 Installation Issues

### Problem: `npm install` fails

**Error**: `EACCES: permission denied`

**Solutions**:
1. Run as administrator (Windows):
   ```bash
   # Right-click PowerShell → Run as Administrator
   npm install
   ```

2. Fix npm permissions (Linux/Mac):
   ```bash
   sudo chown -R $USER:$GROUP ~/.npm
   sudo chown -R $USER:$GROUP ~/.config
   ```

3. Clear npm cache:
   ```bash
   npm cache clean --force
   npm install
   ```

---

**Error**: `Package not found` or `404`

**Solutions**:
1. Check internet connection
2. Verify npm registry:
   ```bash
   npm config get registry
   # Should be: https://registry.npmjs.org/
   ```
3. Reset registry if needed:
   ```bash
   npm config set registry https://registry.npmjs.org/
   ```

---

**Error**: `node-gyp` or native module errors

**Solutions**:
1. Install build tools:
   - Windows: `npm install --global windows-build-tools`
   - Mac: Install Xcode Command Line Tools
   - Linux: `sudo apt-get install build-essential`

2. Rebuild:
   ```bash
   npm rebuild
   ```

---

### Problem: Node version incompatibility

**Error**: `Unsupported engine` or version mismatch

**Solutions**:
1. Check Node version:
   ```bash
   node --version
   # Should be 18.0.0 or higher
   ```

2. Update Node.js:
   - Download from https://nodejs.org
   - Or use nvm: `nvm install 18`

3. Clear and reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

---

## 🚀 Server Issues

### Problem: Server won't start

**Error**: `Port 3000 is already in use`

**Solutions**:
1. Find and kill process (Windows):
   ```powershell
   netstat -ano | findstr :3000
   taskkill /PID <PID> /F
   ```

2. Find and kill process (Linux/Mac):
   ```bash
   lsof -ti:3000 | xargs kill -9
   ```

3. Use different port:
   ```bash
   # Edit vite.config.js, change port to 3001
   ```

---

**Error**: `Cannot find module 'vite'`

**Solutions**:
1. Ensure dependencies installed:
   ```bash
   npm install
   ```

2. Check if node_modules exists:
   ```bash
   ls node_modules
   ```

3. Reinstall if missing:
   ```bash
   rm -rf node_modules
   npm install
   ```

---

**Error**: Blank page or white screen

**Solutions**:
1. Check browser console (F12):
   - Look for red errors
   - Note the error message

2. Clear browser cache:
   - Ctrl+Shift+Delete
   - Clear cached images and files

3. Try hard refresh:
   - Ctrl+Shift+R (Windows/Linux)
   - Cmd+Shift+R (Mac)

4. Rebuild project:
   ```bash
   npm run build
   npm run dev
   ```

---

## 🌐 Browser Issues

### Problem: "Browser not supported" message

**Cause**: Web Serial API not available

**Solutions**:
1. **Use supported browser**:
   - ✅ Chrome 89+
   - ✅ Edge 89+
   - ✅ Opera 75+
   - ❌ Firefox (not supported)
   - ❌ Safari (not supported)

2. **Update browser**:
   - Check: `chrome://version`
   - Update: Settings → About Chrome

3. **Enable flags** (if needed):
   - Navigate to: `chrome://flags`
   - Search: "Serial API"
   - Enable if disabled

---

### Problem: Features not loading

**Error**: Console shows module errors

**Solutions**:
1. Check browser version (must be recent)

2. Disable browser extensions:
   - Open incognito mode (Ctrl+Shift+N)
   - Test if it works

3. Clear browser data:
   - Settings → Privacy → Clear browsing data
   - Select: Cached images and files
   - Clear last hour

---

## 🔌 Arduino Connection Issues

### Problem: "Connect Arduino" button doesn't work

**Cause 1**: Browser doesn't support Web Serial API

**Solution**: Use Chrome, Edge, or Opera (see Browser Issues)

---

**Cause 2**: HTTPS required (in production)

**Solution**:
- Development: Use `localhost` (works without HTTPS)
- Production: Must deploy with HTTPS
- See DEPLOYMENT.md for HTTPS setup

---

**Cause 3**: Permissions denied

**Solution**:
1. Check browser permissions:
   - Click lock icon in address bar
   - Ensure Serial permissions allowed

2. Reset permissions:
   - Settings → Site Settings → Serial ports
   - Remove and reconnect

---

### Problem: Arduino not in port list

**Solutions**:
1. **Check physical connection**:
   - USB cable firmly connected
   - Try different USB port
   - Try different USB cable

2. **Close Arduino IDE Serial Monitor**:
   - Only one app can use serial port at a time
   - Tools → Serial Monitor (close it)

3. **Check device manager** (Windows):
   - Win+X → Device Manager
   - Ports (COM & LPT)
   - Should see "Arduino" or "USB Serial Device"
   - Note COM port number

4. **Check permissions** (Linux):
   ```bash
   # Add user to dialout group
   sudo usermod -a -G dialout $USER
   # Logout and login
   ```

5. **Install/update drivers**:
   - Windows: Install Arduino drivers from arduino.cc
   - Mac: Usually automatic
   - Linux: Usually automatic (check permissions)

---

### Problem: Connection fails or drops immediately

**Error**: "Failed to connect" or immediate disconnect

**Solutions**:
1. **Check baud rate**:
   - Arduino: `Serial.begin(115200)`
   - Dashboard: Settings → 115200
   - **Must match!**

2. **Verify Arduino is running**:
   - Upload sketch to Arduino first
   - Open Serial Monitor (115200 baud)
   - Should see JSON data
   - Close Serial Monitor
   - Try dashboard again

3. **Check USB cable quality**:
   - Use data cable (not charge-only)
   - Try shorter cable (<2 meters)
   - Avoid USB hubs if possible

4. **Check power**:
   - Arduino power LED lit
   - Try powered USB hub
   - Try different USB port

5. **Reset Arduino**:
   - Press reset button
   - Wait for boot
   - Reconnect

---

## 📊 Data Issues

### Problem: No data received from Arduino

**Symptom**: Connected but charts don't update

**Solutions**:
1. **Verify Arduino is sending data**:
   ```bash
   # Close dashboard
   # Open Arduino Serial Monitor (115200 baud)
   # Should see JSON every 50ms
   ```

2. **Check data format**:
   - Must be valid JSON
   - Must end with newline `\n`
   - Example:
     ```json
     {"tilt_angle":45.2,"setpoint":45.0}\n
     ```

3. **Check browser console**:
   - F12 → Console tab
   - Look for parsing errors
   - Note any error messages

4. **Verify baud rate**:
   - Arduino: `Serial.begin(115200)`
   - Dashboard Settings: 115200
   - **Must match exactly**

5. **Check for data corruption**:
   - Electromagnetic interference
   - Move Arduino away from motors
   - Use shielded USB cable

---

### Problem: Data updates slowly or freezes

**Solutions**:
1. **Check update rate**:
   - Arduino should send at 20 Hz (every 50ms)
   - Not faster (overwhelms browser)
   - Not slower (appears laggy)

2. **Reduce data size**:
   - Send only necessary fields
   - Remove debug info from JSON
   - Keep JSON compact

3. **Check browser performance**:
   - Close other tabs
   - Check Task Manager (CPU/Memory)
   - Restart browser

4. **Clear data history**:
   - Dashboard stores last 100 points
   - Refresh page to clear

---

### Problem: Incorrect sensor values

**Symptom**: Values don't match reality

**Solutions**:
1. **Calibrate sensors**:
   - IMU: Run calibration routine
   - Encoder: Set zero position
   - Check sensor mounting

2. **Verify sensor fusion weights**:
   - Default: Encoder 70%, IMU 30%
   - Adjust in Arduino code if needed

3. **Check for drift**:
   - IMU may drift over time
   - Re-calibrate periodically
   - Use encoder as primary source

4. **Verify units**:
   - Angles in degrees (not radians)
   - Speed in percentage (0-100)
   - Check conversion factors

---

## 🎮 Feature Issues

### Problem: Charts not displaying

**Solutions**:
1. **Check data format**:
   - Recharts requires specific format
   - Verify data structure in console

2. **Verify Recharts loaded**:
   - Check browser console for errors
   - Ensure recharts installed:
     ```bash
     npm list recharts
     ```

3. **Check container size**:
   - Charts need parent with height
   - Inspect element in browser

4. **Clear and refresh**:
   - Ctrl+Shift+R (hard refresh)
   - Clear browser cache

---

### Problem: Digital Twin not rendering

**Solutions**:
1. **Check canvas support**:
   - All modern browsers support canvas
   - Check browser console for errors

2. **Verify canvas ref**:
   - React useRef might not be ready
   - Check component mounting

3. **Check animation loop**:
   - useEffect dependency array
   - Data should trigger re-render

4. **Inspect canvas element**:
   - Right-click → Inspect
   - Should see `<canvas>` element
   - Check width/height attributes

---

### Problem: Control commands not working

**Symptom**: Buttons click but nothing happens

**Solutions**:
1. **Check connection**:
   - Must be connected to Arduino
   - "Connected" status in header

2. **Verify emergency stop**:
   - E-stop blocks commands
   - Reset system first

3. **Check command format**:
   - Browser console → Network tab
   - Verify JSON structure
   - Should match expected format

4. **Test Arduino command handler**:
   - Open Serial Monitor
   - Manually send command:
     ```json
     {"command":"SET_ANGLE","angle":45}
     ```
   - Verify Arduino responds

5. **Check angle limits**:
   - 0-85° enforced
   - Outside range rejected
   - Warning shown

---

### Problem: Emergency stop doesn't work

**Critical Issue!**

**Solutions**:
1. **Test physical button**:
   - Press hardware E-stop button
   - Should immediately stop motor
   - If not, fix Arduino wiring!

2. **Test dashboard button**:
   - Click emergency stop
   - Check status updates
   - Verify command sent

3. **Check Arduino handler**:
   - Verify `EMERGENCY_STOP` command handled
   - Should set motor to 0
   - Should set flag

4. **Hardware failsafe**:
   - Always have physical E-stop
   - Never rely on software alone
   - Test regularly!

---

## 🎨 UI/UX Issues

### Problem: Styles not loading

**Symptom**: Plain HTML, no colors/styling

**Solutions**:
1. **Check Tailwind CSS**:
   - Verify tailwind.config.js exists
   - Check postcss.config.js
   - Ensure @tailwind directives in index.css

2. **Rebuild**:
   ```bash
   npm run build
   npm run dev
   ```

3. **Clear Vite cache**:
   ```bash
   rm -rf node_modules/.vite
   npm run dev
   ```

4. **Check browser console**:
   - Look for CSS file 404 errors
   - Verify files loading

---

### Problem: Icons not showing

**Solutions**:
1. **Verify lucide-react installed**:
   ```bash
   npm list lucide-react
   ```

2. **Check import statements**:
   ```javascript
   import { Icon } from 'lucide-react';
   ```

3. **Reinstall if needed**:
   ```bash
   npm install lucide-react --save
   ```

---

### Problem: Responsive design broken

**Solutions**:
1. **Check Tailwind breakpoints**:
   - sm: 640px
   - md: 768px
   - lg: 1024px

2. **Test at different sizes**:
   - F12 → Toggle device toolbar
   - Try various screen sizes

3. **Check CSS specificity**:
   - Tailwind classes might be overridden
   - Use browser inspector

---

## 🔐 Security Issues

### Problem: HTTPS errors in production

**Error**: "Web Serial API requires HTTPS"

**Solutions**:
1. **Use HTTPS hosting**:
   - Netlify (automatic HTTPS)
   - Vercel (automatic HTTPS)
   - GitHub Pages (automatic HTTPS)

2. **Configure SSL certificate**:
   - Use Let's Encrypt (free)
   - Configure reverse proxy (nginx/Apache)

3. **For testing only** (development):
   - Use localhost (HTTPS not required)
   - Or self-signed certificate

---

## 📱 Performance Issues

### Problem: Slow or laggy UI

**Solutions**:
1. **Check data rate**:
   - Arduino sending too fast?
   - Limit to 20 Hz (50ms intervals)

2. **Reduce chart history**:
   - Settings → Chart History Length
   - Lower from 100 to 50

3. **Close other applications**:
   - Free up RAM
   - Close unnecessary browser tabs

4. **Check browser performance**:
   - F12 → Performance tab
   - Record and analyze
   - Look for bottlenecks

5. **Optimize rendering**:
   - React DevTools Profiler
   - Identify slow components
   - Add React.memo() if needed

---

### Problem: High memory usage

**Solutions**:
1. **Clear data history**:
   - Refresh page
   - Clears accumulated data

2. **Check for memory leaks**:
   - F12 → Memory tab
   - Take heap snapshot
   - Look for detached nodes

3. **Limit alert history**:
   - Max 50 alerts stored
   - Older ones auto-removed

---

## 🛠️ Development Issues

### Problem: Hot reload not working

**Solutions**:
1. **Check Vite config**:
   - Ensure HMR enabled
   - Check vite.config.js

2. **Restart dev server**:
   ```bash
   # Ctrl+C to stop
   npm run dev
   ```

3. **Check file watchers**:
   - Linux: Increase limit
     ```bash
     echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
     sudo sysctl -p
     ```

---

### Problem: ESLint errors

**Solutions**:
1. **Check .eslintrc.cjs**:
   - Verify configuration
   - Check plugin versions

2. **Fix auto-fixable issues**:
   ```bash
   npm run lint -- --fix
   ```

3. **Disable specific rules** (if needed):
   ```javascript
   /* eslint-disable rule-name */
   ```

---

## 📋 Diagnostic Commands

Run these to gather information:

```bash
# Check versions
node --version
npm --version

# Check dependencies
npm list --depth=0

# Check for outdated packages
npm outdated

# Verify installation
npm install --dry-run

# Check for errors
npm run lint

# Build test
npm run build

# Check bundle size
npm run build -- --minify
```

---

## 🆘 Getting Help

If issues persist:

1. **Check browser console** (F12):
   - Copy full error messages
   - Note stack traces

2. **Check Arduino Serial Monitor**:
   - Verify data format
   - Note any errors

3. **Review documentation**:
   - README.md
   - QUICK_START.md
   - ARDUINO_GUIDE.md

4. **Test with minimal setup**:
   - Fresh browser profile
   - Minimal extensions
   - Known-good Arduino

5. **Check system requirements**:
   - Node 18+
   - Supported browser
   - USB 2.0/3.0 port

---

## ✅ Prevention Checklist

Avoid issues by following these practices:

- [ ] Keep Node.js updated
- [ ] Use supported browser (Chrome/Edge/Opera)
- [ ] Close Serial Monitor before dashboard
- [ ] Match baud rates (115200)
- [ ] Test Arduino separately first
- [ ] Use quality USB cables
- [ ] Deploy with HTTPS (production)
- [ ] Regularly test emergency stop
- [ ] Monitor browser console
- [ ] Keep dependencies updated

---

**Most issues have simple solutions! Check the basics first. 🔍**

If you've tried everything here and still have issues, there may be a hardware problem or uncommon configuration issue. Double-check all connections and settings.
