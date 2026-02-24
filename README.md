# 🌿 Plant Disease Detector

A React Native + Expo mobile app for detecting plant leaf diseases using YOLOv8 model. The app runs entirely offline on the device without requiring any backend or API.

## Features

- 📸 **Capture photos** using device camera
- 🖼️ **Select images** from gallery
- 🤖 **Offline AI detection** using YOLOv8 model (ONNX format)
- 📊 **Confidence scores** and disease classification
- 💡 **Treatment recommendations** for detected diseases
- 📄 **PDF report generation** with results and metadata
- 🎨 **Beautiful green/white UI** designed for farmers and students

## Prerequisites

- Node.js 18+ and npm/yarn
- Expo CLI: `npm install -g expo-cli`
- Android Studio (for Android APK export)
- Your trained YOLOv8 model (`best.pt`)

## Installation

1. **Clone or download this project**

2. **Install dependencies:**
```bash
npm install
```

3. **Convert your model:**
   - Follow the instructions in `MODEL_CONVERSION.md`
   - Place the converted `best.onnx` file in `assets/models/best.onnx`

4. **Update model classes:**
   - Edit `services/modelService.ts`
   - Update the `CLASS_NAMES` array with your model's class names

## Running the App

### Development Mode

```bash
npm start
```

Then press:
- `a` for Android emulator
- `i` for iOS simulator
- Scan QR code with Expo Go app on your phone

### Android APK Export

1. **Build the app:**
```bash
expo build:android -t apk
```

Or with EAS Build (recommended):
```bash
npm install -g eas-cli
eas login
eas build:android --profile production
```

2. **Download and install** the generated APK on your Android device

## Project Structure

```
plant-disease-detector/
├── app/
│   ├── _layout.tsx      # Root layout with navigation
│   └── index.tsx        # Main screen component
├── services/
│   └── modelService.ts  # ONNX model inference service
├── assets/
│   └── models/
│       └── best.onnx    # Your converted model (place here)
├── package.json
├── app.json
└── README.md
```

## Usage

1. **Launch the app** on your device
2. **Choose an option:**
   - Tap "Capture Photo" to take a picture
   - Tap "Select from Gallery" to choose an existing image
3. **Wait for analysis** - the app will process the image locally
4. **View results:**
   - Disease name
   - Confidence score
   - Treatment recommendations
5. **Generate PDF report** (optional) - tap "Generate PDF Report"
6. **Analyze another** - tap "Analyze Another" to start over

## Model Integration

The app uses ONNX Runtime for React Native to run the YOLOv8 model. Currently, the app includes a mock implementation for testing. To enable actual model inference:

1. Complete the `preprocessImage()` function in `services/modelService.ts`
2. Complete the `postprocessOutput()` function for YOLOv8 output parsing
3. Uncomment the model service calls in `app/index.tsx`

## Customization

### Disease Classes

Update the `CLASS_NAMES` array in `services/modelService.ts` to match your model.

### Treatment Tips

Modify the `diseaseTreatments` object in `app/index.tsx` or `services/modelService.ts` to customize treatment recommendations.

### UI Colors

Edit the color values in `app/index.tsx` styles:
- Primary green: `#4CAF50`
- Background: `#FFFFFF`
- Accent: `#FF9800`

## Troubleshooting

### Model Not Loading
- Ensure `best.onnx` is in `assets/models/` directory
- Check that the model file is included in `app.json` assetBundlePatterns
- Verify model path in `services/modelService.ts`

### Permission Errors
- Grant camera and storage permissions when prompted
- Check `app.json` permissions configuration

### Build Errors
- Ensure all dependencies are installed: `npm install`
- Clear cache: `expo start -c`
- Check Expo SDK version compatibility

## Technologies Used

- **React Native** - Mobile framework
- **Expo** - Development platform
- **ONNX Runtime** - Model inference
- **Expo Camera** - Image capture
- **Expo Image Picker** - Gallery selection
- **Expo Print** - PDF generation
- **YOLOv8** - Object detection model

## Credits

Developed by Chaitanya Raju & Team — SRM University AP

Powered by YOLOv8 | Offline AI Detection

## License

This project is for educational purposes.

