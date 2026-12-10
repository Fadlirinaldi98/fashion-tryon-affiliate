import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { getApiKey, setApiKey, addGalleryItem } from '../lib/store';
import { generateImage, generateVideo } from '../lib/freepik';

const IMAGE_TEMPLATES = [
  {
    label: '🧍 Model memakai produk',
    build: (p) =>
      `Indonesian female model wearing ${p}, TikTok Shop promotional photo, bright clean background, professional e-commerce photography, vertical portrait`,
  },
  {
    label: '🛍️ Foto etalase produk',
    build: (p) =>
      `${p} product photo on aesthetic table, soft daylight, clean minimal background, online shop listing photography, vertical portrait`,
  },
  {
    label: '✨ Gaya konten affiliate',
    build: (p) =>
      `Happy Indonesian woman holding ${p}, smiling at camera, affiliate content creator style, bright indoor light, vertical portrait`,
  },
];

const VIDEO_TEMPLATES = [
  {
    label: '🎬 Video promosi 5 detik',
    build: (p) =>
      `The model gently moves and smiles, showcasing ${p}, smooth camera push-in, bright promotional TikTok video`,
  },
  {
    label: '💃 Model bergerak natural',
    build: (p) =>
      `The woman turns slightly and adjusts ${p} naturally, soft daylight, lively social media fashion video`,
  },
];

export default function GenerateScreen() {
  const [apiKey, setApiKeyState] = useState('');
  const [keySaved, setKeySaved] = useState(false);
  const [mode, setMode] = useState('image');
  const [product, setProduct] = useState('');
  const [photo, setPhoto] = useState(null); // { uri, base64 }
  const [templateIdx, setTemplateIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [result, setResult] = useState(null); // { type, url }

  useEffect(() => {
    getApiKey().then((k) => {
      if (k) {
        setApiKeyState(k);
        setKeySaved(true);
      }
    });
  }, []);

  const saveKey = async () => {
    if (!apiKey.trim()) {
      Alert.alert('Kosong', 'Tempel dulu API key Freepik / Magnific kamu.');
      return;
    }
    await setApiKey(apiKey);
    setKeySaved(true);
    Alert.alert('Tersimpan', 'API key tersimpan di HP ini.');
  };

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Izin ditolak', 'Izinkan akses foto untuk memilih foto produk.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      base64: true,
      quality: 0.8,
    });
    if (!res.canceled && res.assets && res.assets[0]) {
      setPhoto({ uri: res.assets[0].uri, base64: res.assets[0].base64 });
    }
  };

  const templates = mode === 'image' ? IMAGE_TEMPLATES : VIDEO_TEMPLATES;

  const onGenerate = async () => {
    if (!keySaved || !apiKey.trim()) {
      Alert.alert('Belum ada API key', 'Isi dan simpan API key Freepik / Magnific dulu di bagian atas.');
      return;
    }
    if (!product.trim()) {
      Alert.alert('Nama produk kosong', 'Tulis nama produknya, contoh: Blouse Motif Bunga.');
      return;
    }
    if (mode === 'video' && !photo) {
      Alert.alert('Foto produk belum dipilih', 'Video dibuat dari foto produk — pilih fotonya dulu.');
      return;
    }
    const prompt = templates[templateIdx].build(product.trim());
    setBusy(true);
    setResult(null);
    setProgress('Mengirim tugas ke server…');
    try {
      const urls =
        mode === 'image'
          ? await generateImage(apiKey, prompt, setProgress)
          : await generateVideo(apiKey, photo.base64, prompt, setProgress);
      const item = {
        id: Date.now().toString(),
        type: mode,
        url: urls[0],
        prompt,
        product: product.trim(),
        createdAt: new Date().toISOString(),
      };
      await addGalleryItem(item);
      setResult(item);
      setProgress('');
    } catch (e) {
      Alert.alert('Gagal generate', e.message || 'Terjadi kesalahan.');
      setProgress('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🔑 API Key Freepik / Magnific</Text>
        <Text style={styles.cardHint}>
          Generate gambar & video memakai akun API kamu sendiri — kunci yang sama dengan yang dipakai di
          AI Creative Studio kamu. Kunci tersimpan hanya di HP ini.
        </Text>
        <TextInput
          style={styles.input}
          value={apiKey}
          onChangeText={(t) => {
            setApiKeyState(t);
            setKeySaved(false);
          }}
          placeholder="Tempel API key di sini"
          secureTextEntry
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.smallButton} onPress={saveKey}>
          <Text style={styles.smallButtonText}>{keySaved ? '✓ Tersimpan' : 'Simpan API Key'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.modeRow}>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'image' && styles.modeActive]}
          onPress={() => {
            setMode('image');
            setTemplateIdx(0);
          }}
        >
          <Text style={[styles.modeText, mode === 'image' && styles.modeTextActive]}>🖼️ Gambar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeButton, mode === 'video' && styles.modeActive]}
          onPress={() => {
            setMode('video');
            setTemplateIdx(0);
          }}
        >
          <Text style={[styles.modeText, mode === 'video' && styles.modeTextActive]}>🎬 Video</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>📦 Produk</Text>
        <TextInput
          style={styles.input}
          value={product}
          onChangeText={setProduct}
          placeholder="Nama produk, contoh: Blouse Motif Bunga"
        />
        <TouchableOpacity style={styles.photoButton} onPress={pickPhoto}>
          <Text style={styles.photoButtonText}>
            {photo ? '🔄 Ganti Foto Produk' : '🖼️ Pilih Foto Produk'}
          </Text>
        </TouchableOpacity>
        {photo && <Image source={{ uri: photo.uri }} style={styles.preview} resizeMode="cover" />}
        {mode === 'video' && !photo && (
          <Text style={styles.cardHint}>Video dibuat dari foto produk — wajib pilih foto.</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🎨 Gaya</Text>
        {templates.map((t, i) => (
          <TouchableOpacity
            key={t.label}
            style={[styles.templateChip, templateIdx === i && styles.templateActive]}
            onPress={() => setTemplateIdx(i)}
          >
            <Text style={[styles.templateText, templateIdx === i && styles.templateTextActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.generateButton, busy && styles.generateDisabled]}
        onPress={onGenerate}
        disabled={busy}
      >
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.generateText}>
            {mode === 'image' ? '✨ Generate Gambar' : '✨ Generate Video'}
          </Text>
        )}
      </TouchableOpacity>
      {!!progress && <Text style={styles.progress}>{progress}</Text>}

      {result && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>✅ Hasil — tersimpan di Galeri</Text>
          {result.type === 'image' ? (
            <Image source={{ uri: result.url }} style={styles.resultImage} resizeMode="cover" />
          ) : (
            <Text style={styles.cardHint}>Video selesai dibuat.</Text>
          )}
          <TouchableOpacity
            style={styles.smallButton}
            onPress={() => Linking.openURL(result.url)}
          >
            <Text style={styles.smallButtonText}>
              {result.type === 'image' ? 'Buka / Unduh Gambar' : '▶️ Putar / Unduh Video'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  card: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e6e6e6',
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#333', marginBottom: 6 },
  cardHint: { fontSize: 12, color: '#777', marginBottom: 8, lineHeight: 17 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    marginBottom: 8,
  },
  smallButton: {
    backgroundColor: '#333',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  smallButtonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  modeRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  modeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FF6B6B',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  modeActive: { backgroundColor: '#FF6B6B' },
  modeText: { fontSize: 15, fontWeight: '700', color: '#FF6B6B' },
  modeTextActive: { color: '#fff' },
  photoButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  photoButtonText: { fontSize: 14, fontWeight: '600', color: '#333' },
  preview: { width: '100%', height: 200, borderRadius: 10, marginTop: 10 },
  templateChip: {
    padding: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  templateActive: { borderColor: '#FF6B6B', backgroundColor: '#FFF0F0' },
  templateText: { fontSize: 14, color: '#444' },
  templateTextActive: { color: '#FF6B6B', fontWeight: '700' },
  generateButton: {
    backgroundColor: '#FF6B6B',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  generateDisabled: { opacity: 0.6 },
  generateText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  progress: { textAlign: 'center', color: '#666', fontSize: 13, marginBottom: 10 },
  resultImage: { width: '100%', height: 320, borderRadius: 10, marginBottom: 10 },
});
