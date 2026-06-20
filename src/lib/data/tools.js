/**
 * Central registry of all tools. Used by Sidebar, CommandPalette, and the
 * landing page so we never duplicate the list in three places.
 */

export const tools = [
  {
    href: '/',
    label: 'Workspace',
    short: 'Home',
    icon: 'home',
    group: 'workspace',
    description: 'All-in-one editor with format, validate, repair, compare and query modes.'
  },
  {
    href: '/editor/',
    label: 'Editor',
    short: 'Editor',
    icon: 'editor',
    group: 'workspace',
    description: 'Tree-based JSON editor with syntax highlight, folding and transform.'
  },
  {
    href: '/format/',
    label: 'Format',
    short: 'Format',
    icon: 'format',
    group: 'tools',
    description: 'Pretty-print or compact any JSON document in one click.'
  },
  {
    href: '/validate/',
    label: 'Validate',
    short: 'Validate',
    icon: 'validate',
    group: 'tools',
    description: 'Compile a JSON Schema with Ajv and lint the document against it.'
  },
  {
    href: '/repair/',
    label: 'Repair',
    short: 'Repair',
    icon: 'repair',
    group: 'tools',
    description: 'Fix trailing commas, quoting and other broken JSON syntax.'
  },
  {
    href: '/compare/',
    label: 'Compare',
    short: 'Compare',
    icon: 'compare',
    group: 'tools',
    description: 'Diff two documents side by side with a readable textual report.'
  },
  {
    href: '/query/',
    label: 'Query',
    short: 'Query',
    icon: 'query',
    group: 'tools',
    description: 'Run JSONPath / JMESPath / Lodash queries against any document.'
  },
  {
    href: '/csv-to-json/',
    label: 'CSV → JSON',
    short: 'CSV → JSON',
    icon: 'csvToJson',
    group: 'converters',
    description: 'Parse CSV rows into structured JSON objects with Papa Parse.'
  },
  {
    href: '/json-to-csv/',
    label: 'JSON → CSV',
    short: 'JSON → CSV',
    icon: 'jsonToCsv',
    group: 'converters',
    description: 'Flatten an array of JSON objects into a clean CSV export.'
  }
]

export const groupLabels = {
  workspace: 'Workspace',
  tools: 'Tools',
  converters: 'Converters'
}

export const groupOrder = ['workspace', 'tools', 'converters']

/** Normalise a pathname for matching (strip trailing slash except root). */
export function normalizePath(path) {
  if (path === '/') return '/'
  return path.endsWith('/') ? path.slice(0, -1) : path
}

/** True when the given tool href should be marked active for the current path. */
export function isToolActive(toolHref, currentPath) {
  const a = normalizePath(toolHref)
  const b = normalizePath(currentPath)
  if (a === '/') return b === '/'
  return b === a || b.startsWith(a)
}
