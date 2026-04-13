import { useState } from "react";
import { StyleSheet, Text, View, Pressable, ScrollView, Platform } from "react-native";
import * as MediaLibrary from "expo-media-library";

const BATCH_SIZES = [50, 200, 500, 2000];

export default function App() {
  const [status, requestPermission] = MediaLibrary.usePermissions();
  const [log, setLog] = useState("");
  const [running, setRunning] = useState(false);
  const [photosOnly, setPhotosOnly] = useState(false);

  const append = (line) => {
    console.log(line);
    setLog((prev) => prev + line + "\n");
  };

  const runBenchmark = async (batchSize) => {
    if (!status?.granted) {
      const { granted } = await requestPermission();
      if (!granted) return;
    }

    const mediaType = photosOnly
      ? [MediaLibrary.MediaType.photo]
      : [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video];
    const label = photosOnly ? "photos only" : "photos+videos";

    setRunning(true);
    const start = performance.now();
    const { assets, totalCount } = await MediaLibrary.getAssetsAsync({
      first: batchSize,
      mediaType,
      sortBy: [MediaLibrary.SortBy.creationTime],
    });
    const ms = Math.round(performance.now() - start);

    const videos = assets.filter((a) => a.mediaType === "video").length;
    const photos = assets.length - videos;

    append(
      `[${label}] ${batchSize} requested → ${assets.length} returned in ${ms}ms (${photos}p ${videos}v, total=${totalCount})`
    );
    setRunning(false);
  };

  const runAll = async () => {
    for (const size of BATCH_SIZES) {
      await runBenchmark(size);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Media Library Benchmark</Text>
      <Text style={styles.subtitle}>{Platform.OS} ({Platform.Version})</Text>

      <View style={styles.row}>
        <Pressable
          style={[styles.toggle, !photosOnly && styles.toggleActive]}
          onPress={() => setPhotosOnly(false)}
        >
          <Text style={[styles.toggleText, !photosOnly && styles.toggleTextActive]}>Photos+Videos</Text>
        </Pressable>
        <Pressable
          style={[styles.toggle, photosOnly && styles.toggleActive]}
          onPress={() => setPhotosOnly(true)}
        >
          <Text style={[styles.toggleText, photosOnly && styles.toggleTextActive]}>Photos Only</Text>
        </Pressable>
      </View>

      <View style={styles.row}>
        {BATCH_SIZES.map((size) => (
          <Pressable
            key={size}
            style={[styles.btn, running && styles.disabled]}
            onPress={() => runBenchmark(size)}
            disabled={running}
          >
            <Text style={styles.btnText}>{size}</Text>
          </Pressable>
        ))}
        <Pressable
          style={[styles.btn, styles.btnDark, running && styles.disabled]}
          onPress={runAll}
          disabled={running}
        >
          <Text style={styles.btnText}>All</Text>
        </Pressable>
      </View>

      {running && <Text style={styles.running}>Fetching...</Text>}

      <Pressable onPress={() => setLog("")}>
        <Text style={styles.clear}>Clear</Text>
      </Pressable>

      <ScrollView style={styles.logBox}>
        <Text style={styles.logText} selectable>{log || "Tap a button to start."}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 60, paddingHorizontal: 16 },
  title: { fontSize: 20, fontWeight: "bold", textAlign: "center" },
  subtitle: { fontSize: 13, color: "#888", textAlign: "center", marginBottom: 12 },
  row: { flexDirection: "row", gap: 8, justifyContent: "center", marginBottom: 10 },
  toggle: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 6, borderWidth: 1, borderColor: "#ccc" },
  toggleActive: { backgroundColor: "#007AFF", borderColor: "#007AFF" },
  toggleText: { fontSize: 14, color: "#333" },
  toggleTextActive: { color: "#fff", fontWeight: "600" },
  btn: { backgroundColor: "#007AFF", paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  btnDark: { backgroundColor: "#333" },
  disabled: { opacity: 0.4 },
  btnText: { color: "#fff", fontWeight: "600", fontSize: 15 },
  running: { textAlign: "center", color: "#007AFF", marginBottom: 4 },
  clear: { color: "#007AFF", textAlign: "right", fontSize: 13, marginBottom: 4 },
  logBox: { flex: 1, backgroundColor: "#1e1e1e", borderRadius: 8, padding: 12, marginBottom: 20 },
  logText: { fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace", fontSize: 12, color: "#e0e0e0", lineHeight: 18 },
});
