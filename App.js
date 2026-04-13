import { useState } from "react";
import { StyleSheet, Text, View, Pressable, ScrollView } from "react-native";
import * as MediaLibrary from "expo-media-library";

const BATCH_SIZES = [50, 200, 500, 2000];

export default function App() {
  const [status, requestPermission] = MediaLibrary.usePermissions();
  const [results, setResults] = useState([]);
  const [running, setRunning] = useState(false);

  const runBenchmark = async (batchSize) => {
    if (!status?.granted) {
      const { granted } = await requestPermission();
      if (!granted) return;
    }

    setRunning(true);
    const start = performance.now();
    const assets = await MediaLibrary.getAssetsAsync({
      first: batchSize,
      mediaType: [
        MediaLibrary.MediaType.photo,
        MediaLibrary.MediaType.video,
      ],
      sortBy: [MediaLibrary.SortBy.creationTime],
    });
    const elapsed = performance.now() - start;

    const videos = assets.assets.filter((a) => a.mediaType === "video").length;
    const photos = assets.assets.filter((a) => a.mediaType === "photo").length;

    setResults((prev) => [
      {
        batchSize,
        returned: assets.assets.length,
        totalCount: assets.totalCount,
        videos,
        photos,
        elapsed: Math.round(elapsed),
        timestamp: new Date().toLocaleTimeString(),
      },
      ...prev,
    ]);
    setRunning(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Media Library Benchmark</Text>
      <Text style={styles.subtitle}>
        Tap a button to fetch assets and measure time
      </Text>

      <View style={styles.buttons}>
        {BATCH_SIZES.map((size) => (
          <Pressable
            key={size}
            style={[styles.button, running && styles.buttonDisabled]}
            onPress={() => runBenchmark(size)}
            disabled={running}
          >
            <Text style={styles.buttonText}>Fetch {size}</Text>
          </Pressable>
        ))}
      </View>

      {running && <Text style={styles.running}>Fetching...</Text>}

      <ScrollView style={styles.results}>
        {results.map((r, i) => (
          <View key={i} style={styles.resultCard}>
            <Text style={styles.resultTime}>
              {r.elapsed}ms for {r.returned} assets (requested {r.batchSize})
            </Text>
            <Text style={styles.resultDetail}>
              {r.photos} photos, {r.videos} videos | total in library:{" "}
              {r.totalCount}
            </Text>
            <Text style={styles.resultTimestamp}>{r.timestamp}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 20,
  },
  buttons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "center",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  running: {
    textAlign: "center",
    color: "#007AFF",
    marginBottom: 10,
    fontSize: 16,
  },
  results: {
    flex: 1,
  },
  resultCard: {
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  resultTime: {
    fontSize: 16,
    fontWeight: "600",
  },
  resultDetail: {
    fontSize: 13,
    color: "#444",
    marginTop: 2,
  },
  resultTimestamp: {
    fontSize: 11,
    color: "#999",
    marginTop: 2,
  },
});
