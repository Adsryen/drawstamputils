import type { IDrawStampConfig } from '../DrawStampTypes'

export interface WorkbenchDraft {
  version: 1
  savedAt: number
  config: IDrawStampConfig
}

const DB_NAME = 'drawstamp-workbench'
const DB_VERSION = 1
const STORE_NAME = 'drafts'
const DRAFT_KEY = 'latest'
const LOCAL_FALLBACK_KEY = 'drawstamp:workbench:draft:v1'

const isWorkbenchDraft = (value: unknown): value is WorkbenchDraft => {
  if (!value || typeof value !== 'object') return false
  const draft = value as Partial<WorkbenchDraft>
  const config = draft.config as Partial<IDrawStampConfig> | undefined
  return draft.version === 1 &&
    typeof draft.savedAt === 'number' &&
    !!config &&
    typeof config.width === 'number' &&
    typeof config.height === 'number' &&
    Array.isArray(config.companyList) &&
    Array.isArray(config.imageList)
}

const createDraft = (config: IDrawStampConfig): WorkbenchDraft => ({
  version: 1,
  savedAt: Date.now(),
  config
})

const openDatabase = () => new Promise<IDBDatabase>((resolve, reject) => {
  if (typeof indexedDB === 'undefined') {
    reject(new Error('IndexedDB unavailable'))
    return
  }
  const request = indexedDB.open(DB_NAME, DB_VERSION)
  request.onupgradeneeded = () => {
    const database = request.result
    if (!database.objectStoreNames.contains(STORE_NAME)) {
      database.createObjectStore(STORE_NAME)
    }
  }
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error || new Error('IndexedDB open failed'))
  request.onblocked = () => reject(new Error('IndexedDB blocked'))
})

const readIndexedDraft = async () => {
  const database = await openDatabase()
  try {
    return await new Promise<WorkbenchDraft | null>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readonly')
      const request = transaction.objectStore(STORE_NAME).get(DRAFT_KEY)
      request.onsuccess = () => {
        resolve(isWorkbenchDraft(request.result) ? request.result : null)
      }
      request.onerror = () => reject(request.error || new Error('IndexedDB read failed'))
    })
  } finally {
    database.close()
  }
}

const readFallbackDraft = (): WorkbenchDraft | null => {
  try {
    const raw = localStorage.getItem(LOCAL_FALLBACK_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    return isWorkbenchDraft(parsed) ? parsed : null
  } catch {
    return null
  }
}

export const loadWorkbenchDraft = async (): Promise<WorkbenchDraft | null> => {
  let indexedDraft: WorkbenchDraft | null = null
  try {
    indexedDraft = await readIndexedDraft()
  } catch {
    indexedDraft = null
  }
  const fallbackDraft = readFallbackDraft()
  if (!indexedDraft) return fallbackDraft
  if (!fallbackDraft) return indexedDraft
  return fallbackDraft.savedAt > indexedDraft.savedAt ? fallbackDraft : indexedDraft
}

export const saveWorkbenchDraft = async (config: IDrawStampConfig): Promise<WorkbenchDraft> => {
  const draft = createDraft(config)
  try {
    const database = await openDatabase()
    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, 'readwrite')
        transaction.objectStore(STORE_NAME).put(draft, DRAFT_KEY)
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error || new Error('IndexedDB write failed'))
        transaction.onabort = () => reject(transaction.error || new Error('IndexedDB write aborted'))
      })
    } finally {
      database.close()
    }
    try {
      localStorage.removeItem(LOCAL_FALLBACK_KEY)
    } catch {
      // Local fallback is optional when IndexedDB is healthy.
    }
    return draft
  } catch (error) {
    const draftText = JSON.stringify(draft)
    localStorage.setItem(LOCAL_FALLBACK_KEY, draftText)
    return draft
  }
}

export const saveWorkbenchDraftSync = (config: IDrawStampConfig): WorkbenchDraft => {
  const draft = createDraft(config)
  localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(draft))
  return draft
}

export const clearWorkbenchDraft = async () => {
  try {
    const database = await openDatabase()
    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, 'readwrite')
        transaction.objectStore(STORE_NAME).delete(DRAFT_KEY)
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error || new Error('IndexedDB delete failed'))
      })
    } finally {
      database.close()
    }
  } catch {
    // The localStorage fallback is cleared below regardless.
  }
  try {
    localStorage.removeItem(LOCAL_FALLBACK_KEY)
  } catch {
    // Ignore storage cleanup failures.
  }
}
