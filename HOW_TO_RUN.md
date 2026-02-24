# How to Run the App - Step by Step Guide

## Prerequisites
- Node.js installed (Download from nodejs.org if you don't have it)
- Expo Go app installed on your phone (from App Store or Google Play)

## Step 1: Open Terminal/Command Prompt

**Windows:**
- Press `Win + R`, type `cmd` or `powershell`, press Enter
- OR right-click on your project folder and select "Open in Terminal"

## Step 2: Navigate to Project Folder

```bash
cd C:\Users\rajuc\Desktop\idp-app
```

## Step 3: Install Dependencies (First Time Only)

```bash
npm install
```

Wait for it to finish. This only needs to be done once, or when you add new packages.

## Step 4: Start Expo Server

```bash
npx expo start
```

**What happens:**
- Expo will start the development server
- You'll see a QR code in the terminal
- The server runs on port 8081

## Step 5: Connect Your Phone

**Option A: Scan QR Code (Recommended)**
1. Open Expo Go app on your phone
2. Tap "Scan QR Code"
3. Point camera at the QR code in your terminal
4. Wait for app to load

**Option B: Use Expo Go Options**
- Press `a` in terminal for Android emulator
- Press `i` in terminal for iOS simulator (Mac only)
- Press `w` in terminal to open in web browser

## Troubleshooting

### Port 8081 Already in Use

If you see "Port 8081 is being used":
1. Find and kill the process:
   ```bash
   netstat -ano | findstr :8081
   taskkill /PID <PID_NUMBER> /F
   ```
2. Then run `npx expo start` again

### Clear Cache if App Not Loading

```bash
npx expo start --clear
```

### App Won't Open on Phone

1. **Check Wi-Fi**: Phone and computer must be on same Wi-Fi network
2. **Try Tunnel Mode**: 
   ```bash
   npx expo start --tunnel
   ```
3. **Check Firewall**: Make sure Windows Firewall isn't blocking port 8081

### Reinstall Everything

If nothing works:
```bash
# Delete node_modules
rm -rf node_modules

# Delete package-lock.json
rm package-lock.json

# Reinstall
npm install

# Start again
npx expo start --clear
```

## Quick Commands Reference

```bash
# Start server
npx expo start

# Start with cleared cache
npx expo start --clear

# Start with tunnel (for network issues)
npx expo start --tunnel

# Kill process on port 8081 (Windows)
netstat -ano | findstr :8081
taskkill /PID <PID> /F
```

## What You Should See

**In Terminal:**
```
Starting project at C:\Users\rajuc\Desktop\idp-app
Starting Metro Bundler
Waiting on http://localhost:8081
[QR CODE APPEARS HERE]
› Metro waiting on...
› Press a │ open Android
› Press i │ open iOS simulator  
› Press w │ open web
› Press r │ reload app
```

**In Expo Go App:**
- App starts loading
- You see "Plant Disease Detector" with green header
- Two buttons: "Capture Photo" and "Select from Gallery"

## Need Help?

If app still doesn't open:
1. Check terminal for red error messages
2. Make sure all dependencies are installed
3. Try opening in web browser first (press `w`)
4. Check if your phone and computer are on same network

