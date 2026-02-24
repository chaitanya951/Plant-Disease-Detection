# Quick Start Guide

Get your Plant Disease Detector app running in 5 minutes!

## Prerequisites
- Node.js 18+ installed
- Your trained `best.pt` model file

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Convert Your Model (Optional for Testing)

The app works with mock predictions for testing. To use your actual model:

```bash
# Install Ultralytics (if not already installed)
pip install ultralytics

# Convert your model
python convert_model.py

# Copy the converted model
# Copy best.onnx to assets/models/best.onnx
```

## Step 3: Run the App

```bash
npm start
```

Then:
- **For Android**: Press `a` or scan QR code with Expo Go app
- **For iOS**: Press `i` or scan QR code with Expo Go app
- **For Web**: Press `w`

## Step 4: Test the App

1. Open the app on your device/emulator
2. Tap "Capture Photo" or "Select from Gallery"
3. Choose or take a photo of a plant leaf
4. Wait for analysis (currently shows mock predictions)
5. View results and generate PDF report

## Building APK

To create an Android APK for distribution:

```bash
# Install EAS CLI (first time only)
npm install -g eas-cli

# Login to Expo
eas login

# Build APK
eas build:android --profile production --platform android
```

## Current Status

✅ **Working Features:**
- Image capture from camera
- Image selection from gallery
- Beautiful UI with green/white theme
- Mock predictions (for testing)
- PDF report generation
- Treatment recommendations display

🔧 **To Complete:**
- Model inference integration (see `services/modelService.ts`)
- Image preprocessing implementation
- YOLOv8 output postprocessing

## Need Help?

- See `SETUP_GUIDE.md` for detailed setup instructions
- See `MODEL_CONVERSION.md` for model conversion details
- See `README.md` for full project documentation

## Troubleshooting

**App won't start?**
```bash
expo start -c  # Clear cache
```

**Dependencies error?**
```bash
rm -rf node_modules
npm install
```

**Permission errors?**
- Grant camera and storage permissions when prompted
- Check device settings if permissions are denied

