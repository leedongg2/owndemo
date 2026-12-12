// IndexedDB storage shared by the service worker and extension pages.
const DB_NAME = 'owndemo';
const DB_VERSION = 1;
let dbPromise = null;

export function openDB() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('guides')) {
          db.createObjectStore('guides', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('steps')) {
          const s = db.createObjectStore('steps', { keyPath: 'id' });
          s.createIndex('guideId', 'guideId', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

function done(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function store(name, mode = 'readonly') {
  const db = await openDB();
  return db.transaction(name, mode).objectStore(name);
}

export const uid = () => crypto.randomUUID();

export async function putGuide(guide) {
  return done((await store('guides', 'readwrite')).put(guide));
}

export async function getGuide(id) {
  return done((await store('guides')).get(id));
}

export async function listGuides() {
  const all = await done((await store('guides')).getAll());
  return all.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function putStep(step) {
  return done((await store('steps', 'readwrite')).put(step));
}

export async function getStep(id) {
  return done((await store('steps')).get(id));
}

export async function getSteps(guideId) {
  const s = await store('steps');
  const all = await done(s.index('guideId').getAll(guideId));
  return all.sort((a, b) => a.order - b.order);
}

export async function deleteStep(id) {
  return done((await store('steps', 'readwrite')).delete(id));
}

export async function deleteGuide(id) {
  const steps = await getSteps(id);
  const db = await openDB();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(['guides', 'steps'], 'readwrite');
    tx.objectStore('guides').delete(id);
    const ss = tx.objectStore('steps');
    for (const st of steps) ss.delete(st.id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteAll() {
  const db = await openDB();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(['guides', 'steps'], 'readwrite');
    tx.objectStore('guides').clear();
    tx.objectStore('steps').clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
