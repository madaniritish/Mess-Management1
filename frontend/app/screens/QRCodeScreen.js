import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  Share,
  TouchableOpacity,
} from 'react-native';
import { Card, Title, Paragraph, Button, ActivityIndicator } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import QRCode from 'expo-qr-code';
import { qrAPI } from '../api/qr';
import Toast from 'react-native-toast-message';

const QRCodeScreen = () => {
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationPermission, setLocationPermission] = useState(false);

  useEffect(() => {
    checkLocationPermission();
  }, []);

  const checkLocationPermission = async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
    } catch (error) {
      console.error('Error checking location permission:', error);
    }
  };

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return false;
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.error('Error getting location:', error);
      throw error;
    }
  };

  const generateQRCode = async () => {
    if (!locationPermission) {
      const granted = await requestLocationPermission();
      if (!granted) {
        Alert.alert(
          'Location Permission Required',
          'Please enable location access to generate QR codes.',
          [{ text: 'OK' }]
        );
        return;
      }
    }

    try {
      setLoading(true);
      const location = await getCurrentLocation();
      const response = await qrAPI.generateQR(location);
      
      setQrData({
        qrToken: response.qrToken,
        student: response.student,
        expiresIn: response.expiresIn,
        generatedAt: new Date(),
      });

      Toast.show({
        type: 'success',
        text1: 'QR Code Generated',
        text2: 'Show this to the staff for scanning',
      });
    } catch (error) {
      console.error('Error generating QR code:', error);
      Toast.show({
        type: 'error',
        text1: 'Generation Failed',
        text2: error.response?.data?.error || 'Unable to generate QR code',
      });
    } finally {
      setLoading(false);
    }
  };

  const shareQRCode = async () => {
    if (!qrData) return;

    try {
      await Share.share({
        message: `My QR Code for Mess Attendance\n\nStudent: ${qrData.student.name}\nID: ${qrData.student.studentId}\n\nQR Token: ${qrData.qrToken}`,
        title: 'Mess Attendance QR Code',
      });
    } catch (error) {
      console.error('Error sharing QR code:', error);
    }
  };

  const isQRExpired = () => {
    if (!qrData) return false;
    const now = new Date();
    const generatedAt = new Date(qrData.generatedAt);
    const expiryTime = 5 * 60 * 1000; // 5 minutes in milliseconds
    return now.getTime() - generatedAt.getTime() > expiryTime;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.title}>QR Code Generator</Title>
        <Paragraph style={styles.subtitle}>
          Generate your QR code for mess attendance
        </Paragraph>
      </View>

      <Card style={styles.card}>
        <Card.Content>
          {!qrData ? (
            <View style={styles.emptyState}>
              <MaterialIcons name="qr-code" size={64} color="#d1d5db" />
              <Text style={styles.emptyText}>
                No QR code generated yet
              </Text>
              <Text style={styles.emptySubtext}>
                Tap the button below to generate your QR code
              </Text>
            </View>
          ) : (
            <View style={styles.qrContainer}>
              <View style={styles.qrWrapper}>
                <QRCode
                  value={qrData.qrToken}
                  size={200}
                  backgroundColor="white"
                  color="black"
                />
              </View>
              
              <View style={styles.qrInfo}>
                <Text style={styles.studentName}>{qrData.student.name}</Text>
                <Text style={styles.studentId}>ID: {qrData.student.studentId}</Text>
                <Text style={styles.generatedTime}>
                  Generated: {qrData.generatedAt.toLocaleTimeString()}
                </Text>
                
                {isQRExpired() && (
                  <View style={styles.expiredWarning}>
                    <MaterialIcons name="warning" size={16} color="#f59e0b" />
                    <Text style={styles.expiredText}>
                      QR code has expired. Generate a new one.
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}

          <View style={styles.actions}>
            {!qrData || isQRExpired() ? (
              <Button
                mode="contained"
                onPress={generateQRCode}
                loading={loading}
                disabled={loading}
                style={styles.generateButton}
                icon="qr-code"
              >
                {loading ? 'Generating...' : 'Generate QR Code'}
              </Button>
            ) : (
              <View style={styles.buttonRow}>
                <Button
                  mode="contained"
                  onPress={generateQRCode}
                  loading={loading}
                  disabled={loading}
                  style={styles.actionButton}
                  icon="refresh"
                >
                  New QR
                </Button>
                <Button
                  mode="outlined"
                  onPress={shareQRCode}
                  style={styles.actionButton}
                  icon="share"
                >
                  Share
                </Button>
              </View>
            )}
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.instructionsCard}>
        <Card.Content>
          <Title style={styles.instructionsTitle}>How to use:</Title>
          <View style={styles.instructionList}>
            <View style={styles.instructionItem}>
              <MaterialIcons name="location-on" size={20} color="#3b82f6" />
              <Text style={styles.instructionText}>
                Make sure location services are enabled
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <MaterialIcons name="qr-code" size={20} color="#3b82f6" />
              <Text style={styles.instructionText}>
                Generate QR code when you're at the mess
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <MaterialIcons name="schedule" size={20} color="#3b82f6" />
              <Text style={styles.instructionText}>
                QR code expires in 5 minutes
              </Text>
            </View>
            <View style={styles.instructionItem}>
              <MaterialIcons name="person" size={20} color="#3b82f6" />
              <Text style={styles.instructionText}>
                Show QR code to staff for scanning
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 20,
    backgroundColor: '#3b82f6',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#dbeafe',
    textAlign: 'center',
    marginTop: 8,
  },
  card: {
    margin: 16,
    elevation: 2,
    borderRadius: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
  },
  qrContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  qrWrapper: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    marginBottom: 16,
  },
  qrInfo: {
    alignItems: 'center',
  },
  studentName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  studentId: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  generatedTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  expiredWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  expiredText: {
    fontSize: 12,
    color: '#f59e0b',
    marginLeft: 4,
  },
  actions: {
    marginTop: 20,
  },
  generateButton: {
    paddingVertical: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  instructionsCard: {
    margin: 16,
    elevation: 2,
    borderRadius: 12,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  instructionList: {
    gap: 12,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  instructionText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 12,
    flex: 1,
  },
});

export default QRCodeScreen;

