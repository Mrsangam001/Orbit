export type SavedTrack = { id: string; title: string; artist: string; file: Blob; order: number };
export type Wallpaper = { mode: 'paper' | 'current' | 'custom'; image?: Blob };
export type SavedArtwork = { id: string; image: Blob };

type Library = { tracks: SavedTrack[]; covers: SavedArtwork[]; wallpaper?: Wallpaper };
async function openLibrary() {
  return await new Promise<IDBDatabase>((resolve,reject) => {
    const request = indexedDB.open('orbit-music-v1', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('tracks', { keyPath:'id' });
      request.result.createObjectStore('covers', { keyPath:'id' });
      request.result.createObjectStore('settings');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function loadLibrary(): Promise<Library> {
  const database = await openLibrary();
  try {
    return await new Promise((resolve,reject) => {
      const transaction = database.transaction(['tracks','covers','settings'], 'readonly');
      const tracks = transaction.objectStore('tracks').getAll();
      const covers = transaction.objectStore('covers').getAll();
      const wallpaper = transaction.objectStore('settings').get('wallpaper');
      transaction.oncomplete = () => resolve({ tracks:tracks.result, covers:covers.result, wallpaper:wallpaper.result });
      transaction.onabort = () => reject(transaction.error);
    });
  } finally { database.close(); }
}
export async function writeLibrary(store: string, write: (object: IDBObjectStore) => void) {
  const database = await openLibrary();
  try {
    await new Promise<void>((resolve,reject) => {
      const transaction = database.transaction(store,'readwrite');
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
      write(transaction.objectStore(store));
    });
  } finally { database.close(); }
}

export async function prepareArtwork(file: File) {
  if (file.size > 40 * 1024 * 1024) throw new Error('Choose an image under 40 MB.');
  let image: ImageBitmap;
  try { image = await createImageBitmap(file); }
  catch { throw new Error('Choose a readable PNG, JPEG, WebP or GIF image.'); }
  try {
    const scale = Math.min(1, 1920 / Math.max(image.width,image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width*scale));
    canvas.height = Math.max(1, Math.round(image.height*scale));
    const context = canvas.getContext('2d', { alpha:false });
    if (!context) throw new Error('Image processing is unavailable.');
    context.drawImage(image, 0,0,canvas.width,canvas.height);
    return await new Promise<Blob>((resolve,reject) =>
      canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Could not save the image.')), 'image/jpeg', .88),
    );
  } finally { image.close(); }
}
