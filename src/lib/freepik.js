// Klien API Freepik / Magnific — pola async: kirim tugas, lalu poll sampai selesai.
// Dokumentasi pola: POST /v1/ai/<endpoint> -> { data: { task_id, status } }
//                    GET  /v1/ai/<endpoint>/<task_id> -> { data: { status, generated: [url] } }

const BASE = 'https://api.freepik.com';

async function apiFetch(apiKey, path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-freepik-api-key': apiKey,
      ...(options.headers || {}),
    },
  });
  let json = null;
  try {
    json = await res.json();
  } catch (e) {
    // abaikan, ditangani di bawah
  }
  if (!res.ok) {
    const msg =
      (json && (json.message || json.error || (json.data && json.data.message))) ||
      `Server menolak (HTTP ${res.status})`;
    throw new Error(msg);
  }
  return json;
}

function extractTaskId(json) {
  return (
    (json && json.data && json.data.task_id) ||
    (json && json.task_id) ||
    (json && json.data && json.data.id) ||
    null
  );
}

function extractStatus(json) {
  return ((json && json.data && json.data.status) || (json && json.status) || '').toUpperCase();
}

function extractUrls(json) {
  const data = (json && json.data) || {};
  const gen = data.generated || data.result || [];
  if (Array.isArray(gen)) {
    return gen
      .map((g) => (typeof g === 'string' ? g : g.url || g.video || g.image))
      .filter(Boolean);
  }
  if (typeof gen === 'string') return [gen];
  if (data.url) return [data.url];
  return [];
}

async function submitAndPoll(apiKey, endpoint, payload, timeoutMs, onProgress) {
  const submit = await apiFetch(apiKey, endpoint, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  const taskId = extractTaskId(submit);
  if (!taskId) {
    // Sebagian endpoint menjawab langsung dengan hasil
    const urls = extractUrls(submit);
    if (urls.length) return urls;
    throw new Error('Server tidak memberikan nomor tugas. Coba lagi.');
  }
  const started = Date.now();
  let attempt = 0;
  while (Date.now() - started < timeoutMs) {
    attempt += 1;
    if (onProgress) onProgress(`Menunggu hasil… (${Math.round((Date.now() - started) / 1000)} dtk)`);
    await new Promise((r) => setTimeout(r, 5000));
    const check = await apiFetch(apiKey, `${endpoint}/${taskId}`);
    const status = extractStatus(check);
    if (status === 'COMPLETED' || status === 'SUCCESS' || status === 'FINISHED') {
      const urls = extractUrls(check);
      if (!urls.length) throw new Error('Tugas selesai tapi hasilnya kosong.');
      return urls;
    }
    if (status === 'FAILED' || status === 'ERROR') {
      throw new Error('Proses generate gagal di server. Coba prompt lain.');
    }
  }
  throw new Error('Lewat batas waktu menunggu. Coba lagi sebentar lagi.');
}

export async function generateImage(apiKey, prompt, onProgress) {
  return submitAndPoll(
    apiKey,
    '/v1/ai/mystic',
    {
      prompt,
      aspect_ratio: 'social_story_9_16',
      realism: true,
      engine: 'automatic',
    },
    240000,
    onProgress
  );
}

export async function generateVideo(apiKey, imageBase64, prompt, onProgress) {
  return submitAndPoll(
    apiKey,
    '/v1/ai/image-to-video/kling-v2-1',
    {
      image: imageBase64,
      prompt,
      duration: '5',
    },
    420000,
    onProgress
  );
}
