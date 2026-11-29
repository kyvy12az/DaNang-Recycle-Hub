import { useEffect, useRef, useState } from "react";
import { useIsFocused } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import { GLView, type ExpoWebGLRenderingContext } from "expo-gl";
import { ActivityIndicator, AppState, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLiveWasteDetection, type Detection } from "@/hooks/useLiveWasteDetection";

function ObjectBox({ box, label, confidence }: Pick<Detection, "box" | "label" | "confidence">) {
  const caption = `${label} ${(confidence * 100).toFixed(2).replace(/\.?0+$/, "")}%`;
  return (
    <View
      style={[
        styles.box,
        {
          left: `${box.x1 * 100}%`,
          top: `${box.y1 * 100}%`,
          width: `${(box.x2 - box.x1) * 100}%`,
          height: `${(box.y2 - box.y1) * 100}%`,
        },
      ]}
    >
      <Text style={[styles.label, { minWidth: caption.length * 8 + 12 }]}>
        {caption}
      </Text>
    </View>
  );
}

function LiveScanner() {
  const [camera, setCamera] = useState<CameraView | null>(null);
  const [ready, setReady] = useState(false);
  const [glView, setGlView] = useState<GLView | null>(null);
  const [gl, setGl] = useState<ExpoWebGLRenderingContext | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const { detections, status } = useLiveWasteDetection(ready ? camera : null, glView, gl);

  return (
    <View style={styles.container}>
      <CameraView
        ref={setCamera}
        style={StyleSheet.absoluteFill}
        facing="back"
        onCameraReady={() => {
          setCameraError(null);
          setReady(true);
        }}
        onMountError={({ message }) => setCameraError(message)}
      />
      <GLView ref={setGlView} onContextCreate={setGl} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={styles.overlay}>
        {detections.map(({ box, label, confidence, id }) => (
          <ObjectBox key={id} box={box} label={label} confidence={confidence} />
        ))}
      </View>
      {(cameraError || detections.length === 0) && (
        <SafeAreaView pointerEvents="none" edges={["bottom"]} style={styles.status}>
          <Text style={styles.text}>{cameraError ?? status}</Text>
        </SafeAreaView>
      )}
    </View>
  );
}

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const focused = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState === "active");
  const requestedPermission = useRef(false);

  useEffect(() => {
    if (focused && permission?.status === "undetermined" && !requestedPermission.current) {
      requestedPermission.current = true;
      void requestPermission().catch(() => undefined);
    }
  }, [focused, permission?.status, requestPermission]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", state => {
      setForeground(state === "active");
    });
    return () => subscription.remove();
  }, []);

  if (!permission) {
    return <View style={styles.center}><ActivityIndicator color="#4ade80" /></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Cho phép camera để quét rác trực tiếp.</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={() => permission.canAskAgain ? requestPermission() : Linking.openSettings()}
        >
          <Text style={styles.buttonText}>
            {permission.canAskAgain ? "Cấp quyền camera" : "Mở cài đặt"}
          </Text>
        </Pressable>
      </View>
    );
  }

  return focused && foreground ? <LiveScanner /> : <View style={styles.container} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: {
    flex: 1,
    backgroundColor: "#07130d",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
  },
  overlay: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  box: {
    position: "absolute",
    borderWidth: 2,
    borderColor: "#4ade80",
    alignItems: "flex-start",
  },
  label: {
    position: "absolute",
    top: 0,
    left: 0,
    backgroundColor: "#4ade80",
    color: "#07130d",
    paddingHorizontal: 6,
    paddingVertical: 2,
    fontSize: 13,
    fontWeight: "800",
  },
  status: {
    position: "absolute",
    alignSelf: "center",
    bottom: 24,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#07130dcc",
  },
  text: { color: "#fff", textAlign: "center" },
  button: { backgroundColor: "#4ade80", padding: 12, borderRadius: 8 },
  buttonText: { color: "#07130d", fontWeight: "700" },
});
