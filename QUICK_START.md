# 🚀 Quick Start Guide - TLC Tilt Guardian Dashboard

Get up and running in 5 minutes!

## Step 1: Install Dependencies (2 minutes)

```bash
# Navigate to project directory
cd c:\frontend_dashboard

# Install packages
npm install
```

## Step 2: Start Development Server (30 seconds)

```bash
npm run dev
```

The dashboard will open automatically at `http://localhost:3000`

## Step 3: Connect Arduino (1 minute)

### Prerequisites
- Arduino connected via USB
- Arduino running TLC firmware
- Using Chrome, Edge, or Opera browser

### Connection Steps
1. Click **"Connect Arduino"** in the top-right header
2. Select your Arduino from the port picker dialog
3. Click "Connect"
4. Dashboard should show "Connected" status

## Step 4: Start Monitoring! (immediately)

You're all set! The dashboard will now:
- Display real-time sensor data
- Show tilt angle charts
- Enable manual/auto control
- Monitor system safety

## 🎮 Quick Navigation

| Page | Purpose | Key Features |
|------|---------|--------------|
| **Dashboard** | Real-time monitoring | Live data, charts, alerts |
| **Digital Twin** | Visual representation | 2D TLC visualization |
| **Control Panel** | System control | Manual/auto modes, E-stop |
| **Settings** | Configuration | Limits, thresholds, preferences |

## 🔧 Quick Troubleshooting

### "Browser not supported" error
→ Use Chrome 89+, Edge 89+, or Opera 75+

### Arduino not in port list
→ Check USB connection, close Arduino IDE Serial Monitor

### No data showing
→ Verify Arduino baud rate is 115200

### Connection keeps dropping
→ Check USB cable, try different port

## 📝 Quick Tips

1. **First Time Setup**:
   - Go to Settings → verify baud rate (115200)
   - Check safety limits (max 85°)
   - Enable alerts

2. **Manual Control**:
   - Switch to Manual mode in Control Panel
   - Use slider or quick presets
   - Click "Set Angle"

3. **Emergency Stop**:
   - Red button in Control Panel
   - Press physical button on hardware
   - Reset required to resume

4. **View History**:
   - Dashboard page shows last 50 data points
   - Scroll down for sensor details
   - Check alerts panel for warnings

## 🎯 Testing Without Arduino

Want to test the UI without hardware?

1. The dashboard works offline (shows disconnected state)
2. All UI components are functional
3. Charts display placeholder data
4. Perfect for development/demo

## 📊 Expected Data Flow

```
Arduino (115200 baud) 
    ↓ 
USB Serial 
    ↓ 
Web Serial API 
    ↓ 
React Dashboard 
    ↓ 
Real-time UI Updates
```

## 🔐 Safety Checklist

Before operating:
- [ ] Arduino connected and responding
- [ ] Baud rate configured correctly (115200)
- [ ] Safety limits set (0-85°)
- [ ] Emergency stop tested
- [ ] Alerts enabled

## 🎨 Customization

Want to customize? Edit these files:

- **Colors**: `tailwind.config.js`
- **Limits**: Settings page or `src/pages/Settings.jsx`
- **Update Rate**: `src/context/ArduinoContext.jsx`
- **Charts**: `src/pages/Dashboard.jsx`

## 📦 Production Build

Ready to deploy?

```bash
npm run build
```

Output in `dist/` folder. Deploy to any static host (requires HTTPS for Web Serial).

## 🆘 Need Help?

1. Check browser console (F12) for errors
2. Verify Arduino Serial Monitor shows JSON data
3. Review README.md for detailed docs
4. Test with different USB port/cable

---

**You're ready to go! Happy monitoring! 🎉**
