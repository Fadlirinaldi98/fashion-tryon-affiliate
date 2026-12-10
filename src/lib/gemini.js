// Klien Google Gemini API — generate/edit gambar dari beberapa foto referensi.
// Model gambar Gemini menerima banyak gambar sekaligus (karakter + produk + pose)
// dan mengembalikan gambar hasil sebagai base64.

const MODEL = 'gemini-2.5-flash-image';

export async function generatePoseImage(apiKey, prompt, images) {
  // images: [{ base64, mimeType }]
  const parts = [{ text: prompt }];
  for (const img of images) {
    parts.push({
      inline_data: {
        mime_type: img.mimeType || 'image/jpeg',
        data: img.base64,
      },
    });
  }
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: { aspectRatio: '9:16' },
        },
      }),
    }
  );
  let json = null;
  try {
    json = await res.json();
  } catch (e) {
    // ditangani di bawah
  }
  if (!res.ok) {
    const msg =
      (json && json.error && json.error.message) || `Server menolak (HTTP ${res.status})`;
    throw new Error(msg);
  }
  const candidates = (json && json.candidates) || [];
  for (const cand of candidates) {
    const candParts = (cand.content && cand.content.parts) || [];
    for (const part of candParts) {
      const inline = part.inlineData || part.inline_data;
      if (inline && inline.data) {
        return `data:${inline.mimeType || inline.mime_type || 'image/png'};base64,${inline.data}`;
      }
    }
  }
  throw new Error('Server tidak mengembalikan gambar. Coba lagi dengan foto/prompt lain.');
}
