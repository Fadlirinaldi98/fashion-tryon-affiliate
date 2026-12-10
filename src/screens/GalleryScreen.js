import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Linking } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getGallery } from '../lib/store';

export default function GalleryScreen() {
  const [items, setItems] = useState([]);

  useFocusEffect(
    useCallback(() => {
      getGallery().then(setItems);
    }, [])
  );

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Hasil Generate</Text>
      {items.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Belum ada hasil. Buat gambar atau video pertamamu di tab “Buat Konten”.
          </Text>
        </View>
      )}
      {items.map((item) => (
        <View key={item.id} style={styles.card}>
          {item.type === 'image' ? (
            <Image source={{ uri: item.url }} style={styles.thumb} resizeMode="cover" />
          ) : (
            <View style={[styles.thumb, styles.videoThumb]}>
              <Text style={styles.videoIcon}>🎬</Text>
            </View>
          )}
          <View style={styles.info}>
            <Text style={styles.name}>{item.product || 'Konten affiliate'}</Text>
            <Text style={styles.meta}>
              {item.type === 'image' ? 'Gambar' : 'Video'} ·{' '}
              {new Date(item.createdAt).toLocaleDateString('id-ID')}
            </Text>
            {!!item.link && (
              <TouchableOpacity onPress={() => Linking.openURL(item.link)}>
                <Text style={styles.open}>🔗 Link produk →</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ))}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  title: { fontSize: 20, fontWeight: '800', color: '#333', marginBottom: 14 },
  empty: { backgroundColor: '#f9f9f9', borderRadius: 12, padding: 18, borderWidth: 1, borderColor: '#e6e6e6' },
  emptyText: { color: '#777', fontSize: 13, lineHeight: 19 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e6e6e6',
  },
  thumb: { width: 84, height: 110, borderRadius: 8, backgroundColor: '#eee' },
  videoThumb: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#333' },
  videoIcon: { fontSize: 30 },
  info: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  name: { fontSize: 15, fontWeight: '700', color: '#333' },
  meta: { fontSize: 12, color: '#888', marginTop: 3 },
  open: { fontSize: 13, color: '#FF6B6B', fontWeight: '700', marginTop: 8 },
});
