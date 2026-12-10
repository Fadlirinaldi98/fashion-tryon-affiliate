import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

const PRODUCTS = [
  { id: 1, name: 'Dress Floral Summer', price: 189000, emoji: '👗' },
  { id: 2, name: 'Blouse Putih Elegan', price: 129000, emoji: '👚' },
  { id: 3, name: 'Rok Plisket Premium', price: 99000, emoji: '🧣' },
  { id: 4, name: 'Gamis Syari Modern', price: 249000, emoji: '🧕' },
];

export default function HomeScreen({ navigation }) {
  const [wishlist, setWishlist] = useState([]);

  const toggleWishlist = (id) => {
    setWishlist((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Fashion Affiliate Studio</Text>
        <Text style={styles.subtitle}>Buat gambar & video affiliate TikTok dari produkmu</Text>
        <TouchableOpacity
          style={styles.tryButton}
          onPress={() => navigation.navigate('Generate')}
        >
          <Text style={styles.tryButtonText}>✨ Buat Konten Sekarang</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Produk Pilihan</Text>
        {PRODUCTS.map((product) => (
          <View key={product.id} style={styles.productCard}>
            <Text style={styles.productEmoji}>{product.emoji}</Text>
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productPrice}>Rp {product.price.toLocaleString('id-ID')}</Text>
            </View>
            <TouchableOpacity onPress={() => toggleWishlist(product.id)}>
              <Text style={styles.wishlistIcon}>{wishlist.includes(product.id) ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>💡 Cara Kerja</Text>
        <Text style={styles.infoText}>1. Isi API key Gemini gratis di tab Buat Konten (sekali saja)</Text>
        <Text style={styles.infoText}>2. Isi link + nama produk, pilih foto produk, karakter, dan pose referensi</Text>
        <Text style={styles.infoText}>3. Tekan Generate — karakter memakai produkmu dengan pose referensi</Text>
        <Text style={styles.infoText}>4. Hasilnya tersimpan di Galeri — siap posting ke TikTok</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#FF6B6B',
    padding: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#fff',
    marginTop: 5,
  },
  tryButton: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  tryButtonText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '700',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  productCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  productEmoji: {
    fontSize: 34,
    marginRight: 14,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  productPrice: {
    fontSize: 13,
    color: '#FF6B6B',
    fontWeight: '600',
    marginTop: 3,
  },
  wishlistIcon: {
    fontSize: 22,
  },
  infoBox: {
    backgroundColor: '#fffbf0',
    margin: 20,
    marginTop: 0,
    padding: 15,
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 5,
  },
});
