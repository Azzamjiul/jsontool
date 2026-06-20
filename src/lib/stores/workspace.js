import { browser } from '$app/environment'
import { writable } from 'svelte/store'
import { sampleDocument, sampleSchema } from '$lib/data/sample'
import { contentToText, deepClone } from '$lib/utils/json'
import { idbDelete, idbGet, idbListHistory, idbPushHistory, idbSet } from '$lib/persistence/idb'

const LOCAL_KEY = 'json-suite:workspace'
const LARGE_DOCUMENT_KEY = 'json-suite:large-document'
const MAX_LOCAL_BYTES = 80_000
const HISTORY_LIMIT = 20
// Bump when persisted workspace state needs a one-time migration in revive().
const SCHEMA_VERSION = 2

function buildDefaults() {
  return {
    schemaVersion: SCHEMA_VERSION,
    activeRoute: '/',
    document: {
      content: { json: deepClone(sampleDocument) },
      mode: 'text',
      title: 'Sample document'
    },
    schemaText: JSON.stringify(sampleSchema, null, 2),
    compare: {
      leftText: JSON.stringify(sampleDocument, null, 2),
      rightText: JSON.stringify(
        {
          ...sampleDocument,
          number: 456,
          status: 'changed'
        },
        null,
        2
      )
    },
    query: {
      expression: '$.nested.object',
      languageId: 'jsonpath'
    },
    csv: {
      inputText: 'name,score\nAda,98\nLin,100',
      outputText: '',
      mode: 'json-to-csv'
    },
    ui: {
      darkMode: true,
      sidebarCollapsed: false,
      compareLayout: 'horizontal', // 'horizontal' | 'vertical'
      guidesHidden: {} // { [modeId]: true } — guides shown by default
    },
    // Per-mode Workbench results so switching tabs (or reloading) keeps the
    // last output. Keyed by mode id (edit/format/validate/...). Each entry:
    //   { hasResult, outputText, reportText, resultContent, resultMode }
    results: {},
    persistedAt: null
  }
}

function reviveWorkspace(raw) {
  const defaults = buildDefaults()
  if (!raw || typeof raw !== 'object') return defaults

  return {
    ...defaults,
    ...raw,
    document: (() => {
      const doc = { ...defaults.document, ...(raw.document || {}) }
      const isStale = !raw.schemaVersion || raw.schemaVersion < SCHEMA_VERSION
      // One-time migration: old sessions stored the previous default 'tree'.
      // Normalize to 'text' once, then record the schema version so a user's
      // deliberate later choice of tree/table is respected across reloads.
      if (isStale && doc.mode === 'tree') {
        doc.mode = 'text'
      }
      return doc
    })(),
    compare: {
      ...defaults.compare,
      ...(raw.compare || {})
    },
    query: {
      ...defaults.query,
      ...(raw.query || {})
    },
    csv: {
      ...defaults.csv,
      ...(raw.csv || {})
    },
    ui: {
      ...defaults.ui,
      ...(raw.ui || {})
    },
    results: (() => {
      const stored = { ...defaults.results, ...(raw.results || {}) }
      const isStale = !raw.schemaVersion || raw.schemaVersion < SCHEMA_VERSION
      // Migrate per-mode result editor modes the same way as document.mode.
      if (isStale) {
        for (const key of Object.keys(stored)) {
          if (stored[key]?.resultMode === 'tree') stored[key].resultMode = 'text'
        }
      }
      return stored
    })()
  }
}

function readLocalWorkspace() {
  if (!browser) {
    return buildDefaults()
  }

  try {
    const stored = window.localStorage.getItem(LOCAL_KEY)
    return reviveWorkspace(stored ? JSON.parse(stored) : null)
  } catch {
    return buildDefaults()
  }
}

function createWorkspaceStore() {
  const store = writable(readLocalWorkspace())
  let persistTimer

  async function persistLargeState(state) {
    if (!browser) return

    const serialized = JSON.stringify({
      document: state.document,
      compare: state.compare,
      csv: state.csv,
      query: state.query,
      schemaText: state.schemaText
    })

    if (serialized.length > MAX_LOCAL_BYTES) {
      await idbSet(LARGE_DOCUMENT_KEY, JSON.parse(serialized))
    } else {
      await idbDelete(LARGE_DOCUMENT_KEY)
    }
  }

  function queuePersist(state) {
    if (!browser) return

    window.clearTimeout(persistTimer)
    persistTimer = window.setTimeout(async () => {
      try {
        const snapshot = {
          ...state,
          persistedAt: new Date().toISOString()
        }

        window.localStorage.setItem(LOCAL_KEY, JSON.stringify(snapshot))
        await persistLargeState(snapshot)
        await idbPushHistory({
          timestamp: snapshot.persistedAt,
          route: snapshot.activeRoute,
          document: contentToText(snapshot.document.content)
        })
      } catch {
        // Persistence is best-effort; keep the editor responsive even if storage fails.
      }
    }, 200)
  }

  store.subscribe((state) => {
    queuePersist(state)
  })

  return {
    subscribe: store.subscribe,
    setRoute(route) {
      store.update((state) => ({ ...state, activeRoute: route }))
    },
    setDocumentContent(content) {
      store.update((state) => ({
        ...state,
        document: {
          ...state.document,
          content
        }
      }))
    },
    setDocumentMode(mode) {
      store.update((state) => ({
        ...state,
        document: {
          ...state.document,
          mode
        }
      }))
    },
    setDocumentTitle(title) {
      store.update((state) => ({
        ...state,
        document: {
          ...state.document,
          title
        }
      }))
    },
    setSchemaText(schemaText) {
      store.update((state) => ({ ...state, schemaText }))
    },
    setCompareLeft(leftText) {
      store.update((state) => ({
        ...state,
        compare: { ...state.compare, leftText }
      }))
    },
    setCompareRight(rightText) {
      store.update((state) => ({
        ...state,
        compare: { ...state.compare, rightText }
      }))
    },
    setQueryExpression(expression) {
      store.update((state) => ({
        ...state,
        query: { ...state.query, expression }
      }))
    },
    setQueryLanguage(languageId) {
      store.update((state) => ({
        ...state,
        query: { ...state.query, languageId }
      }))
    },
    setCsvInput(inputText) {
      store.update((state) => ({
        ...state,
        csv: { ...state.csv, inputText }
      }))
    },
    setCsvOutput(outputText) {
      store.update((state) => ({
        ...state,
        csv: { ...state.csv, outputText }
      }))
    },
    setCsvMode(mode) {
      store.update((state) => ({
        ...state,
        csv: { ...state.csv, mode }
      }))
    },
    setDarkMode(darkMode) {
      store.update((state) => ({
        ...state,
        ui: { ...state.ui, darkMode }
      }))
    },
    setSidebarCollapsed(sidebarCollapsed) {
      store.update((state) => ({
        ...state,
        ui: { ...state.ui, sidebarCollapsed }
      }))
    },
    setCompareLayout(compareLayout) {
      store.update((state) => ({
        ...state,
        ui: { ...state.ui, compareLayout }
      }))
    },
    setGuideHidden(modeId, hidden) {
      store.update((state) => ({
        ...state,
        ui: { ...state.ui, guidesHidden: { ...state.ui.guidesHidden, [modeId]: hidden } }
      }))
    },
    // Persist one mode's Workbench result without touching the other modes.
    setResult(modeId, result) {
      store.update((state) => ({
        ...state,
        results: { ...state.results, [modeId]: result }
      }))
    },
    clearAllResults() {
      store.update((state) => ({ ...state, results: {} }))
    },
    async hydrateLargeState() {
      if (!browser) return
      const loaded = await idbGet(LARGE_DOCUMENT_KEY)
      if (loaded) {
        store.update((state) => reviveWorkspace({ ...state, ...loaded }))
      }
    },
    clearWorkspace() {
      const defaults = buildDefaults()
      store.set(defaults)
      if (browser) {
        window.localStorage.removeItem(LOCAL_KEY)
        idbDelete(LARGE_DOCUMENT_KEY)
      }
    },
    async loadHistory(limit = HISTORY_LIMIT) {
      if (!browser) return []
      return idbListHistory(limit)
    }
  }
}

export const workspace = createWorkspaceStore()
