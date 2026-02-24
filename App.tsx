import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { StatusBar } from 'expo-status-bar';
import { initializeModel, predictImage, getTreatment } from './services/modelService';
import { decode } from 'jpeg-js';
import { toByteArray } from 'base64-js';


export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<{
    disease: string;
    confidence: number;
  } | null>(null);

  const requestPermissions = async () => {
    try {
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
      const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (cameraStatus !== 'granted' || mediaStatus !== 'granted') {
        Alert.alert('Permissions Required', 'Camera and media library permissions are required to use this app.');
        return false;
      }
      return true;
    } catch (error) {
      console.error('Permission error:', error);
      return false;
    }
  };

  const pickImage = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setImage(result.assets[0].uri);
        setPrediction(null);
        processImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image. Please try again.');
      console.error('Image picker error:', error);
    }
  };

  const takePicture = async () => {
    try {
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setImage(result.assets[0].uri);
        setPrediction(null);
        processImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take picture. Please try again.');
      console.error('Camera error:', error);
    }
  };

  const processImage = async (imageUri: string) => {
    setLoading(true);
    
    try {
      const base64 = await FileSystem.readAsStringAsync(imageUri, { encoding: 'base64' });
      const bytes = toByteArray(base64);
      const img = decode(bytes, { useTArray: true });
      const data = img.data;
      let g = 0, t = 0;
      const step = 40;
      for (let i = 0; i < data.length - 3; i += step * 4) {
        const r = data[i];
        const green = data[i + 1];
        const b = data[i + 2];
        const bright = r + green + b;
        if (bright > 90 && green > r + 10 && green > b + 10) g++;
        t++;
      }
      const ratio = t ? g / t : 0;
      if (ratio < 0.12) {
        Alert.alert('Not a leaf', 'Please select a plant leaf image.');
        setPrediction(null);
        return;
      }
      await initializeModel();
      const result = await predictImage(imageUri);
      setPrediction(result);
    } catch (error) {
      Alert.alert('Error', 'Failed to process image. Please try again.');
      console.error('Processing error:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = async () => {
    if (!image || !prediction) {
      Alert.alert('Error', 'No prediction available to generate report.');
      return;
    }

    try {
      setLoading(true);
      
      const base64Image = await FileSystem.readAsStringAsync(image, {
        encoding: 'base64',
      });

      const currentDate = new Date().toLocaleString();
      const treatment = getTreatment(prediction.disease);

      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body {
                font-family: Arial, sans-serif;
                padding: 20px;
                color: #333;
              }
              .header {
                text-align: center;
                color: #4CAF50;
                border-bottom: 2px solid #4CAF50;
                padding-bottom: 10px;
                margin-bottom: 20px;
              }
              .image-container {
                text-align: center;
                margin: 20px 0;
              }
              .image-container img {
                max-width: 100%;
                height: auto;
                border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0,0,0,0.1);
              }
              .result-section {
                background-color: #f5f5f5;
                padding: 15px;
                border-radius: 8px;
                margin: 20px 0;
              }
              .result-item {
                margin: 10px 0;
              }
              .result-label {
                font-weight: bold;
                color: #4CAF50;
              }
              .treatment-section {
                background-color: #e8f5e9;
                padding: 15px;
                border-radius: 8px;
                margin: 20px 0;
                border-left: 4px solid #4CAF50;
              }
              .footer {
                text-align: center;
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid #ddd;
                color: #666;
                font-size: 12px;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>🌿 Plant Disease Detection Report</h1>
            </div>
            
            <div class="image-container">
              <img src="data:image/jpeg;base64,${base64Image}" alt="Plant Leaf" />
            </div>
            
            <div class="result-section">
              <h2>Detection Results</h2>
              <div class="result-item">
                <span class="result-label">Disease:</span> ${prediction.disease}
              </div>
              <div class="result-item">
                <span class="result-label">Confidence:</span> ${(prediction.confidence * 100).toFixed(2)}%
              </div>
              <div class="result-item">
                <span class="result-label">Date & Time:</span> ${currentDate}
              </div>
            </div>
            
            <div class="treatment-section">
              <h3>💡 Treatment Recommendation</h3>
              <p>${treatment}</p>
            </div>
            
            <div class="footer">
              <p>Developed by Chaitanya Raju & Team — SRM University AP</p>
              <p>Powered by YOLOv8 | Offline AI Detection</p>
            </div>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert('Success', `PDF saved to: ${uri}`);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate PDF. Please try again.');
      console.error('PDF generation error:', error);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setPrediction(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>🌿 Plant Disease Detector</Text>
        <Text style={styles.headerSubtitle}>Offline AI Detection for Plant Health</Text>
      </View>
      
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {!image ? (
          <View style={styles.actionContainer}>
            <TouchableOpacity style={styles.button} onPress={takePicture}>
              <Text style={styles.buttonIcon}>📸</Text>
              <Text style={styles.buttonText}>Capture Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.button} onPress={pickImage}>
              <Text style={styles.buttonIcon}>🖼️</Text>
              <Text style={styles.buttonText}>Select from Gallery</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.resultContainer}>
            <Image source={{ uri: image }} style={styles.image} />
            
            {loading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4CAF50" />
                <Text style={styles.loadingText}>Analyzing plant leaf...</Text>
              </View>
            )}

            {prediction && !loading && (
              <View style={styles.predictionContainer}>
                <View style={styles.resultCard}>
                  <Text style={styles.resultLabel}>Disease Detected</Text>
                  <Text style={styles.resultDisease}>{prediction.disease}</Text>
                </View>

                <View style={styles.resultCard}>
                  <Text style={styles.resultLabel}>Confidence Score</Text>
                  <Text style={styles.resultConfidence}>
                    {(prediction.confidence * 100).toFixed(2)}%
                  </Text>
                </View>

                <View style={styles.treatmentCard}>
                  <Text style={styles.treatmentTitle}>💡 Treatment Recommendation</Text>
                  <Text style={styles.treatmentText}>
                    {getTreatment(prediction.disease)}
                  </Text>
                </View>

                <View style={styles.actionButtons}>
                  <TouchableOpacity style={styles.pdfButton} onPress={generatePDF}>
                    <Text style={styles.pdfButtonText}>📄 Generate PDF Report</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.resetButton} onPress={reset}>
                    <Text style={styles.resetButtonText}>🔄 Analyze Another</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Powered by YOLOv8 | Offline AI Detection
          </Text>
        </View>
      </ScrollView>
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.backButton} onPress={reset}>
          <Text style={styles.backButtonText}>⬅ Back to Home</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerContainer: {
    backgroundColor: '#4CAF50',
    padding: 20,
    paddingTop: 10,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#E8F5E9',
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  actionContainer: {
    gap: 20,
    marginTop: 40,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  resultContainer: {
    marginTop: 20,
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 20,
    resizeMode: 'cover',
    backgroundColor: '#f0f0f0',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 30,
  },
  loadingText: {
    marginTop: 10,
    color: '#4CAF50',
    fontSize: 16,
  },
  predictionContainer: {
    gap: 15,
  },
  resultCard: {
    backgroundColor: '#F5F5F5',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  resultLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  resultDisease: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  resultConfidence: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  treatmentCard: {
    backgroundColor: '#E8F5E9',
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  treatmentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 10,
  },
  treatmentText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  actionButtons: {
    gap: 12,
    marginTop: 10,
  },
  pdfButton: {
    backgroundColor: '#FF9800',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pdfButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4CAF50',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  resetButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 20,
    alignItems: 'center',
  },
  backButton: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4CAF50',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  backButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    marginTop: 40,
    marginBottom: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
});
