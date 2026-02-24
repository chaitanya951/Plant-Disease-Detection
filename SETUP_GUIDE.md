# Setup Guide - Plant Disease Detector

This guide will walk you through setting up and running the Plant Disease Detector app.

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Expo SDK 50
- React Native
- Image picker and camera libraries
- PDF generation libraries

## Step 2: Convert Your Model

### Option A: Convert to ONNX (Recommended)

1. **Install Ultralytics YOLOv8:**
```bash
pip install ultralytics
```

2. **Convert your model:**
```bash
python -c "from ultralytics import YOLO; model = YOLO('best.pt'); model.export(format='onnx', imgsz=640, simplify=True)"
```

Or create a Python script `convert_model.py`:
```python
from ultralytics import YOLO

# Load your trained model
model = YOLO('best.pt')

# Export to ONNX
model.export(
    format='onnx',
    imgsz=640,
    simplify=True,
    opset=12
)
```

3. **Copy the model:**
   - Copy `best.onnx` to `assets/models/best.onnx` in your project

### Option B: Convert to TensorFlow Lite

```bash
python -c "from ultralytics import YOLO; model = YOLO('best.pt'); model.export(format='tflite', imgsz=640)"
```

Then copy `best.tflite` to `assets/models/`

## Step 3: Update Model Configuration

1. **Open `services/modelService.ts`**
2. **Update class names** to match your model:
```typescript
const CLASS_NAMES = [
  'Early Blight',    // Update these
  'Late Blight',     // to match your
  'Leaf Miner',      // model's classes
  'Healthy',
];
```

3. **Uncomment ONNX runtime imports** when ready:
```typescript
import * as FileSystem from 'expo-file-system';
import { InferenceSession, Tensor } from 'onnxruntime-react-native';
```

## Step 4: Install ONNX Runtime (Optional - for actual inference)

**Note:** The app currently uses mock predictions for testing. To enable actual model inference:

1. **For ONNX Runtime:**
   - ONNX Runtime for React Native may require a custom native module
   - Consider using `@tensorflow/tfjs-react-native` for TensorFlow Lite instead

2. **For TensorFlow Lite:**
```bash
npm install @tensorflow/tfjs-react-native @tensorflow/tfjs-platform-react-native
```

## Step 5: Run the App

### Development Mode

```bash
npm start
```

Then:
- Press `a` for Android emulator
- Press `i` for iOS simulator
- Scan QR code with Expo Go app on your phone

### Build APK for Android

**Using EAS Build (Recommended):**

1. Install EAS CLI:
```bash
npm install -g eas-cli
```

2. Login:
```bash
eas login
```

3. Configure build:
```bash
eas build:configure
```

4. Build APK:
```bash
eas build:android --profile production --platform android
```

**Using Expo CLI (Legacy):**

```bash
expo build:android -t apk
```

## Step 6: Test the App

1. Launch the app
2. Grant camera and storage permissions when prompted
3. Take a photo or select from gallery
4. Wait for prediction (currently mock data)
5. View results and generate PDF report

## Troubleshooting

### Model Not Found
- Ensure `best.onnx` is in `assets/models/` directory
- Check file name matches exactly: `best.onnx`
- Verify model is included in build (check `app.json` assetBundlePatterns)

### Permission Errors
- On Android: Check `app.json` permissions
- On iOS: Ensure Info.plist includes camera and photo library permissions
- Grant permissions manually in device settings if needed

### Build Errors
- Clear cache: `expo start -c`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check Expo SDK version compatibility

### Model Inference Not Working
- The app currently uses mock predictions
- To enable real inference, implement the model service functions
- See `MODEL_CONVERSION.md` for detailed instructions

## Next Steps

1. **Implement actual model inference** in `services/modelService.ts`
2. **Complete image preprocessing** function
3. **Complete YOLOv8 postprocessing** function
4. **Test with real plant leaf images**
5. **Customize treatment recommendations** based on your needs

## Need Help?

- Check `MODEL_CONVERSION.md` for model conversion details
- Review `README.md` for project overview
- See Expo documentation: https://docs.expo.dev/

