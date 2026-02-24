# Model Conversion Guide

This guide explains how to convert your YOLOv8 `best.pt` model to ONNX format for use in the React Native app.

## Prerequisites

1. Python 3.8+
2. Ultralytics YOLOv8 installed
3. Your trained `best.pt` model file

## Step 1: Install Ultralytics

```bash
pip install ultralytics
```

## Step 2: Convert to ONNX

### Option A: Using Python Script

Create a conversion script `convert_to_onnx.py`:

```python
from ultralytics import YOLO

# Load your trained model
model = YOLO('best.pt')

# Export to ONNX format
model.export(
    format='onnx',
    imgsz=640,  # Input image size (must match training)
    simplify=True,  # Simplify ONNX model
    opset=12,  # ONNX opset version
)
```

Run the script:
```bash
python convert_to_onnx.py
```

This will create `best.onnx` in the same directory.

### Option B: Using Command Line

```bash
yolo export model=best.pt format=onnx imgsz=640 simplify=True
```

## Step 3: Place Model in App

1. Copy `best.onnx` to `assets/models/best.onnx` in your React Native project
2. Update the `MODEL_PATH` in `services/modelService.ts` if needed

## Step 4: Verify Model Classes

Update the `CLASS_NAMES` array in `services/modelService.ts` to match your model's class names in the correct order.

## Alternative: TensorFlow Lite Conversion

If you prefer TensorFlow Lite:

```python
from ultralytics import YOLO

model = YOLO('best.pt')
model.export(format='tflite', imgsz=640)
```

Then use `@tensorflow/tfjs-react-native` instead of `onnxruntime-react-native`.

## Testing the Model

You can test the converted ONNX model using:

```python
import onnxruntime as ort
import numpy as np

# Load the model
session = ort.InferenceSession('best.onnx')

# Get input/output names
input_name = session.get_inputs()[0].name
output_name = session.get_outputs()[0].name

# Create dummy input (1, 3, 640, 640)
dummy_input = np.random.randn(1, 3, 640, 640).astype(np.float32)

# Run inference
outputs = session.run([output_name], {input_name: dummy_input})
print(f"Output shape: {outputs[0].shape}")
```

## Notes

- ONNX Runtime for React Native may require additional native dependencies
- Ensure the model input size matches (640x640 by default for YOLOv8)
- The model will be bundled with your app, increasing APK size
- Consider model quantization for smaller file size if needed

