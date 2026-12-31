# ✅ Installation & Setup Checklist

Use this checklist to ensure everything is set up correctly.

## 📋 Pre-Installation

- [ ] **Node.js 18+** installed
  - Check: `node --version`
  - Download: https://nodejs.org
  
- [ ] **npm or yarn** available
  - Check: `npm --version`
  
- [ ] **Git** installed (optional, for version control)
  - Check: `git --version`
  
- [ ] **Supported Browser** (Chrome 89+, Edge 89+, or Opera 75+)
  - Check: Open browser and visit chrome://version
  
- [ ] **Arduino** connected via USB
  - Arduino IDE installed
  - TLC firmware uploaded to Arduino
  - Arduino Serial Monitor closed

## 📦 Installation Steps

- [ ] Navigate to project directory
  ```bash
  cd c:\frontend_dashboard
  ```

- [ ] Install dependencies
  ```bash
  npm install
  ```
  - Expected time: 2-5 minutes
  - Watch for errors
  - All packages should install successfully

- [ ] Verify installation
  ```bash
  npm list --depth=0
  ```
  - Should show all main dependencies

## 🚀 First Run

- [ ] Start development server
  ```bash
  npm run dev
  ```
  
- [ ] Browser opens automatically
  - If not, manually visit: http://localhost:3000
  
- [ ] Dashboard loads without errors
  - Check browser console (F12)
  - No red errors should appear

- [ ] UI displays correctly
  - Navigation sidebar visible
  - Header with "Connect Arduino" button
  - All pages accessible

## 🔌 Arduino Connection

- [ ] Arduino firmware uploaded
  - See ARDUINO_GUIDE.md for firmware details
  
- [ ] Baud rate set to 115200
  - In Arduino sketch
  - In dashboard Settings page
  
- [ ] Arduino Serial Monitor closed
  - Cannot run simultaneously with dashboard
  
- [ ] Click "Connect Arduino" button
  
- [ ] Select correct port from dialog
  
- [ ] Connection status shows "Connected"
  
- [ ] Real-time data appears
  - Tilt angle updates
  - Charts display data
  - Sensor values change

## 📊 Feature Testing

### Dashboard Page
- [ ] Stats cards show live data
- [ ] Charts update in real-time
- [ ] Alerts panel displays messages
- [ ] Sensor details show readings

### Digital Twin Page
- [ ] Canvas renders TLC visualization
- [ ] Tilt angle animates smoothly
- [ ] Setpoint indicator visible
- [ ] Information cards update

### Control Panel Page
- [ ] Mode switching works (Manual/Auto)
- [ ] Angle slider functional
- [ ] Quick presets clickable
- [ ] Emergency stop button visible
- [ ] System status displays

### Settings Page
- [ ] All settings editable
- [ ] Save button works
- [ ] Settings persist after refresh
- [ ] System info displays

## 🛡️ Safety Testing

- [ ] Test angle limits
  - Try setting angle > 85°
  - Should show warning/prevent
  
- [ ] Test emergency stop
  - Click emergency stop button
  - Motor should halt
  - Status should update
  
- [ ] Test system reset
  - After emergency stop
  - Should clear E-stop state
  
- [ ] Test disconnection
  - Unplug Arduino
  - Dashboard should show "Disconnected"
  - Reconnect should work

## 🎨 UI/UX Verification

- [ ] Responsive design works
  - Resize browser window
  - Test on different screen sizes
  - Mobile view (if applicable)
  
- [ ] Navigation works
  - All pages accessible
  - Active page highlighted
  - Smooth transitions
  
- [ ] Colors and styling correct
  - Tailwind CSS loaded
  - Icons display properly
  - Charts render correctly
  
- [ ] Interactive elements work
  - Buttons clickable
  - Inputs functional
  - Tooltips appear (if any)

## 📝 Documentation Review

- [ ] README.md readable
- [ ] QUICK_START.md clear
- [ ] DEPLOYMENT.md helpful
- [ ] ARDUINO_GUIDE.md understandable
- [ ] PROJECT_SUMMARY.md comprehensive

## 🔧 Development Setup (Optional)

- [ ] VS Code extensions installed
  - ESLint
  - Prettier
  - Tailwind CSS IntelliSense
  
- [ ] ESLint working
  - Run: `npm run lint`
  - No critical errors
  
- [ ] Code formatting configured
  - Prettier active
  - Format on save enabled

## 🌐 Browser Testing

- [ ] Chrome tested
  - Web Serial API works
  - All features functional
  
- [ ] Edge tested (optional)
  - Same as Chrome
  
- [ ] Opera tested (optional)
  - Same as Chrome
  
- [ ] Firefox/Safari (expected to fail)
  - Shows "Browser not supported" message

## 📦 Production Build Testing

- [ ] Build completes successfully
  ```bash
  npm run build
  ```
  
- [ ] Preview production build
  ```bash
  npm run preview
  ```
  
- [ ] Production build works
  - No console errors
  - All features functional
  - Performance good

## 🚀 Deployment Preparation (Optional)

- [ ] Choose deployment platform
  - Netlify, Vercel, or GitHub Pages
  
- [ ] HTTPS configured
  - Required for Web Serial API
  
- [ ] Environment variables set (if any)
  
- [ ] Build optimization enabled
  
- [ ] Asset compression active

## ✅ Final Verification

- [ ] All features working
- [ ] No console errors
- [ ] Arduino connection stable
- [ ] Data updates in real-time
- [ ] Safety features active
- [ ] UI responsive and attractive
- [ ] Documentation complete
- [ ] Ready for demonstration

## 🎯 Ready to Go!

If all items are checked:
- ✅ Installation complete
- ✅ System tested
- ✅ Features verified
- ✅ Ready for use/demo

## 🆘 Troubleshooting

If any item fails, refer to:
1. README.md - Complete documentation
2. QUICK_START.md - Setup guide
3. Browser console - Error messages
4. Arduino Serial Monitor - Hardware testing

## 📞 Common Issues

| Issue | Solution |
|-------|----------|
| Dependencies won't install | Update Node.js, clear npm cache |
| Server won't start | Check port 3000 is free |
| Arduino won't connect | Close Serial Monitor, check USB |
| No data received | Verify baud rate, check JSON format |
| Browser not supported | Use Chrome, Edge, or Opera |
| Charts not updating | Check React DevTools, verify data |

---

**Checklist Complete? You're ready to monitor TLC operations! 🎉**

Print this checklist or keep it open during setup for reference.
