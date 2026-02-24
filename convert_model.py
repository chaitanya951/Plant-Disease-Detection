"""
YOLOv8 Model Conversion Script
Converts best.pt to ONNX format for use in React Native app

Usage:
    python convert_model.py
"""

from ultralytics import YOLO
import os

def convert_model():
    """Convert YOLOv8 model from PyTorch to ONNX format"""
    
    # Path to your trained model
    model_path = 'best.pt'
    
    if not os.path.exists(model_path):
        print(f"Error: Model file '{model_path}' not found!")
        print("Please ensure best.pt is in the current directory.")
        return
    
    print(f"Loading model from {model_path}...")
    model = YOLO(model_path)
    
    print("Exporting to ONNX format...")
    try:
        # Export to ONNX
        model.export(
            format='onnx',
            imgsz=640,           # Input image size (must match training)
            simplify=True,       # Simplify ONNX model
            opset=12,           # ONNX opset version
            dynamic=False,      # Static batch size
        )
        
        print("\n✅ Conversion successful!")
        print(f"ONNX model saved as: best.onnx")
        print("\nNext steps:")
        print("1. Copy best.onnx to assets/models/ directory in your React Native project")
        print("2. Update CLASS_NAMES in services/modelService.ts to match your model's classes")
        print("3. Uncomment ONNX runtime imports in services/modelService.ts")
        
    except Exception as e:
        print(f"\n❌ Conversion failed: {e}")
        print("\nMake sure you have installed ultralytics:")
        print("  pip install ultralytics")

if __name__ == '__main__':
    convert_model()

