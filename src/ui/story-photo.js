// Re-encode accepted photos to remove metadata and keep each Firestore record small.
export async function prepareStoryPhoto(file) {
  if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw Error('Choose a JPG, PNG or WebP photo.');
  if (file.size > 10 * 1024 * 1024) throw Error('Choose a photo smaller than 10 MB.');
  const bitmap = await createImageBitmap(file);
  try {
    if (!bitmap.width || !bitmap.height) throw Error('The photo could not be read.');
    const canvas = document.createElement('canvas'), context = canvas.getContext('2d');
    if (!context) throw Error('Photo processing is unavailable.');
    let size = 1200;
    while (size >= 300) {
      const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.82, 0.68, 0.52]) {
        const url = canvas.toDataURL('image/jpeg', quality);
        if (url.startsWith('data:image/jpeg;base64,') && url.length <= 400000) return url;
      }
      size = Math.floor(size * 0.75);
    }
    throw Error('This photo could not be resized. Try a smaller image.');
  } finally { bitmap.close(); }
}
export const validStoryPhoto = value => typeof value === 'string' && value.length <= 400000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
