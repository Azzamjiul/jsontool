const DB_NAME = 'json-suite'
const DB_VERSION = 1
const KV_STORE = 'kv'
const HISTORY_STORE = 'history'

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = () => {
      const db = request.result

      if (!db.objectStoreNames.contains(KV_STORE)) {
        db.createObjectStore(KV_STORE)
      }

      if (!db.objectStoreNames.contains(HISTORY_STORE)) {
        db.createObjectStore(HISTORY_STORE, { keyPath: 'id', autoIncrement: true })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function withStore(storeName, mode, callback) {
  const db = await openDatabase()

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode)
    const store = tx.objectStore(storeName)

    let result
    try {
      result = callback(store)
    } catch (error) {
      reject(error)
      return
    }

    tx.oncomplete = () => resolve(result)
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

export async function idbGet(key) {
  return withStore(KV_STORE, 'readonly', (store) => {
    return new Promise((resolve, reject) => {
      const request = store.get(key)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  })
}

export async function idbSet(key, value) {
  return withStore(KV_STORE, 'readwrite', (store) => {
    return new Promise((resolve, reject) => {
      const request = store.put(value, key)
      request.onsuccess = () => resolve(value)
      request.onerror = () => reject(request.error)
    })
  })
}

export async function idbDelete(key) {
  return withStore(KV_STORE, 'readwrite', (store) => {
    return new Promise((resolve, reject) => {
      const request = store.delete(key)
      request.onsuccess = () => resolve(undefined)
      request.onerror = () => reject(request.error)
    })
  })
}

export async function idbPushHistory(entry) {
  return withStore(HISTORY_STORE, 'readwrite', (store) => {
    return new Promise((resolve, reject) => {
      const request = store.add(entry)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  })
}

export async function idbListHistory(limit = 20) {
  return withStore(HISTORY_STORE, 'readonly', (store) => {
    return new Promise((resolve, reject) => {
      const results = []
      const request = store.openCursor(null, 'prev')

      request.onsuccess = () => {
        const cursor = request.result
        if (!cursor || results.length >= limit) {
          resolve(results)
          return
        }
        results.push(cursor.value)
        cursor.continue()
      }

      request.onerror = () => reject(request.error)
    })
  })
}
