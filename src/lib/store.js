import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_API = 'gemini_api_key';
const KEY_GALLERY = 'gallery_items';

export async function getApiKey() {
  try {
    return (await AsyncStorage.getItem(KEY_API)) || '';
  } catch (e) {
    return '';
  }
}

export async function setApiKey(value) {
  await AsyncStorage.setItem(KEY_API, value.trim());
}

export async function getGallery() {
  try {
    const raw = await AsyncStorage.getItem(KEY_GALLERY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export async function addGalleryItem(item) {
  const items = await getGallery();
  items.unshift(item);
  // Hasil gambar disimpan sebagai data URI — batasi jumlahnya agar penyimpanan tidak penuh
  await AsyncStorage.setItem(KEY_GALLERY, JSON.stringify(items.slice(0, 30)));
  return items;
}
