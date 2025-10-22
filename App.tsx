import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
  Platform,
  ScrollView
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { CameraView, CameraType, FlashMode, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';

const { width, height } = Dimensions.get('window');

type MediaType = 'photo' | 'video';

export default function App() {
  // Camera permissions
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();

  // Camera state
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('off');
  const [isRecording, setIsRecording] = useState(false);
  const [mediaType, setMediaType] = useState<MediaType>('photo');

  // Media state
  const [capturedMedia, setCapturedMedia] = useState<string | null>(null);
  const [recentMedia, setRecentMedia] = useState<MediaLibrary.Asset[]>([]);
  const [showGallery, setShowGallery] = useState(false);

  const cameraRef = useRef<CameraView>(null);

  // Request permissions on mount
  useEffect(() => {
    requestCameraPermission();
    requestMediaPermission();
  }, []);

  // Load recent media from library
  const loadRecentMedia = async () => {
    if (mediaPermission?.granted) {
      const media = await MediaLibrary.getAssetsAsync({
        first: 20,
        sortBy: ['creationTime'],
      });
      setRecentMedia(media.assets);
    }
  };

  useEffect(() => {
    if (mediaPermission?.granted) {
      loadRecentMedia();
    }
  }, [mediaPermission]);

  // Toggle camera facing
  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  // Toggle flash
  const toggleFlash = () => {
    setFlash(current => {
      if (current === 'off') return 'on';
      if (current === 'on') return 'auto';
      return 'off';
    });
  };

  // Capture photo
  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 1,
          base64: false,
        });

        if (photo && photo.uri) {
          setCapturedMedia(photo.uri);

          // Save to media library
          if (mediaPermission?.granted) {
            await MediaLibrary.saveToLibraryAsync(photo.uri);
            await loadRecentMedia();
            Alert.alert('Success', 'Photo saved to gallery!');
          }
        }
      } catch (error) {
        console.error('Error taking picture:', error);
        Alert.alert('Error', 'Failed to take picture');
      }
    }
  };

  // Record video
  const recordVideo = async () => {
    if (cameraRef.current) {
      try {
        if (isRecording) {
          // Stop recording
          cameraRef.current.stopRecording();
          setIsRecording(false);
        } else {
          // Start recording
          setIsRecording(true);
          const video = await cameraRef.current.recordAsync({
            maxDuration: 60, // 60 seconds max
          });

          if (video && video.uri) {
            setCapturedMedia(video.uri);

            // Save to media library
            if (mediaPermission?.granted) {
              await MediaLibrary.saveToLibraryAsync(video.uri);
              await loadRecentMedia();
              Alert.alert('Success', 'Video saved to gallery!');
            }
          }
        }
      } catch (error) {
        console.error('Error recording video:', error);
        Alert.alert('Error', 'Failed to record video');
        setIsRecording(false);
      }
    }
  };

  // Toggle media type
  const toggleMediaType = () => {
    setMediaType(current => current === 'photo' ? 'video' : 'photo');
  };

  // Render permission request screen
  if (!cameraPermission || !mediaPermission) {
    return (
      <View style={styles.container}>
        <Text>Loading permissions...</Text>
      </View>
    );
  }

  if (!cameraPermission.granted || !mediaPermission.granted) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <View style={styles.permissionContainer}>
            <Text style={styles.permissionText}>
              We need your permission to use the camera and access media library
            </Text>
            <TouchableOpacity
              style={styles.permissionButton}
              onPress={() => {
                requestCameraPermission();
                requestMediaPermission();
              }}
            >
              <Text style={styles.permissionButtonText}>Grant Permissions</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // Render preview screen
  if (capturedMedia) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: capturedMedia }}
              style={styles.previewImage}
              resizeMode="contain"
            />
            <View style={styles.previewControls}>
              <TouchableOpacity
                style={styles.previewButton}
                onPress={() => setCapturedMedia(null)}
              >
                <Text style={styles.previewButtonText}>Take Another</Text>
              </TouchableOpacity>
            </View>
          </View>
          <StatusBar style="light" />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // Render gallery view
  if (showGallery) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <View style={styles.galleryContainer}>
            <View style={styles.galleryHeader}>
              <Text style={styles.galleryTitle}>Recent Media</Text>
              <TouchableOpacity onPress={() => setShowGallery(false)}>
                <Text style={styles.closeButton}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.galleryGrid}>
              {recentMedia.map((item, index) => (
                <TouchableOpacity
                  key={item.id || index}
                  onPress={() => {
                    setCapturedMedia(item.uri);
                    setShowGallery(false);
                  }}
                >
                  <Image
                    source={{ uri: item.uri }}
                    style={styles.galleryImage}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          <StatusBar style="light" />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // Render camera screen
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={facing}
            flash={flash}
            mode={mediaType === 'photo' ? 'picture' : 'video'}
          />
          <View style={styles.cameraOverlay}>
            {/* Top controls */}
            <View style={styles.topControls}>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={toggleFlash}
              >
                <Text style={styles.controlButtonText}>
                  {flash === 'off' ? '⚡ OFF' : flash === 'on' ? '⚡ ON' : '⚡ AUTO'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.controlButton}
                onPress={toggleMediaType}
              >
                <Text style={styles.controlButtonText}>
                  {mediaType === 'photo' ? '📷 PHOTO' : '🎥 VIDEO'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Bottom controls */}
            <View style={styles.bottomControls}>
              {/* Gallery button */}
              <TouchableOpacity
                style={styles.galleryButton}
                onPress={() => setShowGallery(true)}
              >
                {recentMedia.length > 0 && (
                  <Image
                    source={{ uri: recentMedia[0].uri }}
                    style={styles.galleryThumbnail}
                  />
                )}
                {recentMedia.length === 0 && (
                  <View style={styles.galleryThumbnailEmpty}>
                    <Text style={styles.galleryThumbnailText}>📁</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Capture/Record button */}
              <TouchableOpacity
                style={[
                  styles.captureButton,
                  isRecording && styles.captureButtonRecording
                ]}
                onPress={mediaType === 'photo' ? takePicture : recordVideo}
              >
                <View style={[
                  styles.captureButtonInner,
                  isRecording && styles.captureButtonInnerRecording
                ]} />
              </TouchableOpacity>

              {/* Flip camera button */}
              <TouchableOpacity
                style={styles.flipButton}
                onPress={toggleCameraFacing}
              >
                <Text style={styles.flipButtonText}>🔄</Text>
              </TouchableOpacity>
            </View>

            {/* Recording indicator */}
            {isRecording && (
              <View style={styles.recordingIndicator}>
                <View style={styles.recordingDot} />
                <Text style={styles.recordingText}>REC</Text>
              </View>
            )}
          </View>
        </View>
        <StatusBar style="light" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
    justifyContent: 'space-between',
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 20 : 40,
    paddingHorizontal: 20,
  },
  controlButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  controlButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    paddingHorizontal: 20,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  captureButtonRecording: {
    borderColor: '#ff0000',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },
  captureButtonInnerRecording: {
    borderRadius: 10,
    backgroundColor: '#ff0000',
  },
  flipButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  flipButtonText: {
    fontSize: 30,
  },
  galleryButton: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    overflow: 'hidden',
  },
  galleryThumbnail: {
    width: '100%',
    height: '100%',
  },
  galleryThumbnailEmpty: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  galleryThumbnailText: {
    fontSize: 30,
  },
  recordingIndicator: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 80,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#fff',
    marginRight: 8,
  },
  recordingText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  permissionText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 30,
  },
  permissionButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  previewImage: {
    flex: 1,
    width: '100%',
  },
  previewControls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  previewButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  previewButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  galleryContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  galleryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  galleryTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  closeButton: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  galleryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 5,
  },
  galleryImage: {
    width: width / 3 - 10,
    height: width / 3 - 10,
    margin: 5,
    borderRadius: 5,
  },
});
