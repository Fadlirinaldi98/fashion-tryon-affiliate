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
import { generatePoseImage } from '../lib/gemini';

const STYLES = [
  { label: '🛍️ Etalase terang', text: 'bright clean studio background, professional e-commerce photography' },
  { label: '🏠 Di dalam rumah', text: 'cozy bright living room background, natural window light, lifestyle photo' },
  { label: '🌆 Di luar ruangan', text: 'outdoor city street background, daylight, lifestyle fashion photography' },
];

export default function GenerateScreen() {
  const [apiKey, setApiKeyState] = useState('');
  const [keySaved, setKeySaved] = useState(false);
  const [productLink, setProductLink] = useState('');
  const [productName, setProductName] = useState('');
  const [productPhoto, setProductPhoto] = useState(null);
  const [characterPhoto, setCharacterPhoto] = useState(null);
  const [posePhoto, setPosePhoto] = useState(null);
  const [styleIdx, setStyleIdx] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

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
      Alert.alert('Kosong', 'Tempel dulu API key Gemini kamu.');
      return;
    }
    await setApiKey(apiKey);
    setKeySaved(true);
    Alert.alert('Tersimpan', 'API key tersimpan di HP ini.');
  };

  const pick = async (setter) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Izin ditolak', 'Izinkan akses foto untuk memilih gambar.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      base64: true,
      quality: 0.85,
    });
    if (!res.canceled && res.assets && res.assets[0]) {
      const a = res.assets[0];
      setter({ uri: a.uri, base64: a.base64, mimeType: a.mimeType || 'image/jpeg' });
    }
  };

  const onGenerate = async () => {
    if (!keySaved || !apiKey.trim()) {
      Alert.alert('Belum ada API key', 'Isi dan simpan API key Gemini dulu di bagian atas.');
      return;
    }
    if (!productPhoto) {
      Alert.alert('Foto produk kosong', 'Pilih foto produknya dulu.');
      return;
    }
    if (!characterPhoto && !posePhoto) {
      Alert.alert('Referensi kosong', 'Pilih minimal foto karakter atau pose referensi.');
      return;
    }

    const images = [];
    const refs = [];
    if (characterPhoto) {
      images.push(characterPhoto);
      refs.push(`image ${images.length} is the CHARACTER reference — keep this exact person's face and identity`);
    }
    images.push(productPhoto);
    refs.push(`image ${images.length} is the PRODUCT photo — keep the product design, color and details identical`);
    if (posePhoto) {
      images.push(posePhoto);
      refs.push(`image ${images.length} is the POSE reference — copy this exact pose, body position and camera angle`);
    }

    const prompt =
      `Create a vertical 9:16 TikTok affiliate promotional photo. ` +
      `References: ${refs.join('; ')}. ` +
      `The character wears/uses the product${productName.trim() ? ` (${productName.trim()})` : ''} ` +
      `${posePhoto ? 'in exactly the pose from the pose reference' : 'in a natural attractive pose'}, ` +
      `looking at the camera, ${STYLES[styleIdx].text}. Photorealistic, sharp details.`;

    setBusy(true);
    setResult(null);
    try {
      const dataUri = await generatePoseImage(apiKey, prompt, images);
      const item = {
        id: Date.now().toString(),
        type: 'image',
        url: dataUri,
        product: productName.trim() || 'Konten affiliate',
        link: productLink.trim(),
        createdAt: new Date().toISOString(),
      };
      await addGalleryItem(item);
      setResult(item);
    } catch (e) {
      Alert.alert('Gagal generate', e.message || 'Terjadi kesalahan.');
    } finally {
      setBusy(false);
    }
  };

  const PhotoSlot = ({ title, hint, photo, setter }) => (
    <View style={styles.slot}>
      <Text style={styles.slotTitle}>{title}</Text>
      <TouchableOpacity style={styles.photoButton} onPress={() => pick(setter)}>
        {photo ? (
          <Image source={{ uri: photo.uri }} style={styles.slotImage} resizeMode="cover" />
        ) : (
          <Text style={styles.photoButtonText}>＋ Pilih{'\n'}{hint}</Text>
        )}
      </TouchableOpacity>
      {photo && <Text style={styles.slotOk}>✓ terpilih — ketuk untuk ganti</Text>}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🔑 API Key Gemini (gratis)</Text>
        <Text style={styles.cardHint}>
          Ambil gratis di aistudio.google.com/apikey — login pakai akun Google kamu, tekan
          “Create API key”, salin, tempel di sini. Kunci tersimpan hanya di HP ini.
        </Text>
        <TextInput
          style={styles.input}
          value={apiKey}
          onChangeText={(t) => {
            setApiKeyState(t);
            setKeySaved(false);
          }}
          placeholder="Tempel API key Gemini di sini"
          secureTextEntry
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.smallButton} onPress={saveKey}>
          <Text style={styles.smallButtonText}>{keySaved ? '✓ Tersimpan' : 'Simpan API Key'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🔗 Produk</Text>
        <TextInput
          style={styles.input}
          value={productLink}
          onChangeText={setProductLink}
          placeholder="Link produk TikTok Shop"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          value={productName}
          onChangeText={setProductName}
          placeholder="Nama produk, contoh: Blouse Motif Bunga"
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🖼️ Foto Referensi</Text>
        <View style={styles.slotRow}>
          <PhotoSlot title="Foto Produk" hint="foto produk" photo={productPhoto} setter={setProductPhoto} />
          <PhotoSlot title="Karakter" hint="foto model" photo={characterPhoto} setter={setCharacterPhoto} />
          <PhotoSlot title="Pose Referensi" hint="foto pose" photo={posePhoto} setter={setPosePhoto} />
        </View>
        <Text style={styles.cardHint}>
          Karakter = orang yang tampil. Pose referensi = gaya/pose yang ditiru. Hasilnya: karakter
          memakai produkmu dengan pose persis referensi.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>🎨 Latar</Text>
        {STYLES.map((s, i) => (
          <TouchableOpacity
            key={s.label}
            style={[styles.templateChip, styleIdx === i && styles.templateActive]}
            onPress={() => setStyleIdx(i)}
          >
            <Text style={[styles.templateText, styleIdx === i && styles.templateTextActive]}>
              {s.label}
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
          <Text style={styles.generateText}>✨ Generate Sekarang</Text>
        )}
      </TouchableOpacity>
      {busy && <Text style={styles.progress}>Sedang dibuat… biasanya 20–60 detik.</Text>}

      {result && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>✅ Hasil — tersimpan di Galeri</Text>
          <Image source={{ uri: result.url }} style={styles.resultImage} resizeMode="cover" />
          {!!result.link && (
            <TouchableOpacity style={styles.smallButton} onPress={() => Linking.openURL(result.link)}>
              <Text style={styles.smallButtonText}>🔗 Buka Link Produk</Text>
            </TouchableOpacity>
          )}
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
  cardHint: { fontSize: 12, color: '#777', marginTop: 8, lineHeight: 17 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
    marginBottom: 8,
  },
  smallButton: { backgroundColor: '#333', padding: 10, borderRadius: 8, alignItems: 'center' },
  smallButtonText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  slotRow: { flexDirection: 'row', gap: 8 },
  slot: { flex: 1 },
  slotTitle: { fontSize: 12, fontWeight: '700', color: '#333', marginBottom: 6, textAlign: 'center' },
  photoButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    borderRadius: 10,
    height: 130,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoButtonText: { fontSize: 13, fontWeight: '600', color: '#888', textAlign: 'center', lineHeight: 19 },
  slotImage: { width: '100%', height: '100%' },
  slotOk: { fontSize: 10, color: '#2e9e5b', textAlign: 'center', marginTop: 4 },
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
  resultImage: { width: '100%', height: 380, borderRadius: 10, marginBottom: 10 },
});
