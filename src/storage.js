// IndexedDB 設定維持單一資料庫與兩個 store
const DB_NAME = 'yaoSiteDB'
const DB_VERSION = 1
const CALENDAR_STORE = 'calendar'
const TASKS_STORE = 'tasks'
const CALENDAR_KEY = 'events'
const TASKS_KEY = 'list'

const supportsIndexedDB = () => typeof window !== 'undefined' && 'indexedDB' in window

function openDatabase() {
  if (!supportsIndexedDB()) {
    return Promise.reject(new Error('IndexedDB not supported'))
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(CALENDAR_STORE)) {
        db.createObjectStore(CALENDAR_STORE)
      }
      if (!db.objectStoreNames.contains(TASKS_STORE)) {
        db.createObjectStore(TASKS_STORE)
      }
    }

    request.onsuccess = () => {
      resolve(request.result)
    }

    request.onerror = () => {
      reject(request.error)
    }
  })
}

async function readValue(storeName, key) {
  try {
    const db = await openDatabase()
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly')
      const store = transaction.objectStore(storeName)
      const request = store.get(key)

      request.onsuccess = () => {
        resolve(request.result ?? null)
      }

      request.onerror = () => {
        reject(request.error)
      }
    })
  } catch (error) {
    console.error(`Failed to read ${storeName} data`, error)
    return null
  }
}

async function writeValue(storeName, key, value) {
  try {
    const db = await openDatabase()
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite')
      const store = transaction.objectStore(storeName)
      const request = store.put(value, key)

      request.onsuccess = () => {
        resolve()
      }

      request.onerror = () => {
        reject(request.error)
      }
    })
  } catch (error) {
    console.error(`Failed to write ${storeName} data`, error)
  }
}

export async function loadCalendarEvents() {
  const data = await readValue(CALENDAR_STORE, CALENDAR_KEY)
  return data && typeof data === 'object' ? data : {}
}

export function saveCalendarEvents(events) {
  return writeValue(CALENDAR_STORE, CALENDAR_KEY, events)
}

export async function loadTasks() {
  const data = await readValue(TASKS_STORE, TASKS_KEY)
  return Array.isArray(data) ? data : []
}

export function saveTasks(tasks) {
  return writeValue(TASKS_STORE, TASKS_KEY, tasks)
}

export function indexedDBAvailable() {
  return supportsIndexedDB()
}
