import type { DialogueEntry, ItemId, PuzzleFlags, SceneId } from './types';

export interface SaveData {
  version: 1;
  savedAt: number;
  currentScene: SceneId;
  visitedScenes: SceneId[];
  collectedItems: ItemId[];
  installedBonusItems: ItemId[];
  selectedItem: ItemId | null;
  puzzle: PuzzleFlags;
  soundEnabled: boolean;
  dialogue: DialogueEntry;
  dialogueQueue?: DialogueEntry[];
  witchPopupOpen?: boolean;
}

const DB_NAME = 'putt_putt_fusion_db';
const DB_VERSION = 1;
const STORE_NAME = 'saves';
const SAVE_KEY = 'slot_auto';
const LS_KEY = 'putt_putt_fusion_save_v1';
const LS_META_KEY = 'putt_putt_fusion_save_meta_v1';
const LS_HIGHEST_DIM_KEY = 'putt_putt_fusion_highest_dim_v1';

export function getHighestDimensionSync(): number {
  try {
    const raw = localStorage.getItem(LS_HIGHEST_DIM_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 1;
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 10) {
      return parsed;
    }
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return 1;
}

export function recordHighestDimension(dim: number): number {
  const clamped = Math.max(1, Math.min(10, Math.floor(dim)));
  const current = getHighestDimensionSync();
  const next = Math.max(current, clamped);
  try {
    localStorage.setItem(LS_HIGHEST_DIM_KEY, String(next));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  return next;
}

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

function writeMeta(data: SaveData) {
  try {
    localStorage.setItem(
      LS_META_KEY,
      JSON.stringify({
        savedAt: data.savedAt,
        scene: data.currentScene,
        itemCount: data.collectedItems.length,
      }),
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export async function saveGame(
  payload: Omit<SaveData, 'version' | 'savedAt'>,
): Promise<'idb' | 'local' | 'none'> {
  const data: SaveData = {
    version: 1,
    savedAt: Date.now(),
    ...payload,
  };

  let savedTo: 'idb' | 'local' | 'none' = 'none';

  // Always keep a localStorage mirror for instant boot checks & fallback
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
    writeMeta(data);
    savedTo = 'local';
  } catch {
    // localStorage may be disabled or full
  }

  // Primary persistent store: IndexedDB
  try {
    const db = await openIdb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(data, SAVE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('IDB put failed'));
    });
    db.close();
    savedTo = 'idb';
  } catch {
    // Fallback already handled via localStorage
  }

  return savedTo;
}

function isValidSave(raw: unknown): raw is SaveData {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Partial<SaveData>;
  return (
    obj.version === 1 &&
    typeof obj.currentScene === 'string' &&
    Array.isArray(obj.visitedScenes) &&
    Array.isArray(obj.collectedItems) &&
    obj.puzzle !== undefined &&
    typeof obj.puzzle === 'object'
  );
}

export async function loadGame(): Promise<SaveData | null> {
  // Try IndexedDB first
  try {
    const db = await openIdb();
    const record = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(SAVE_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('IDB get failed'));
    });
    db.close();
    if (isValidSave(record)) {
      return record;
    }
  } catch {
    // Fall through to localStorage
  }

  // Fallback to localStorage
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidSave(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function clearSave(): Promise<void> {
  try {
    localStorage.removeItem(LS_KEY);
    localStorage.removeItem(LS_META_KEY);
  } catch {
    // Ignore
  }

  try {
    const db = await openIdb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(SAVE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('IDB delete failed'));
    });
    db.close();
  } catch {
    // Ignore
  }
}

export function getSaveSummarySync(): {
  savedAt: number;
  scene: SceneId;
  itemCount: number;
} | null {
  try {
    const raw = localStorage.getItem(LS_META_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      savedAt?: number;
      scene?: SceneId;
      itemCount?: number;
    };
    if (typeof parsed.savedAt === 'number' && typeof parsed.scene === 'string') {
      return {
        savedAt: parsed.savedAt,
        scene: parsed.scene,
        itemCount: typeof parsed.itemCount === 'number' ? parsed.itemCount : 0,
      };
    }
  } catch {
    // Ignore
  }
  return null;
}

export function hasSavedGameSync(): boolean {
  return getSaveSummarySync() !== null;
}
