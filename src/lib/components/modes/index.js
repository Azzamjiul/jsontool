/**
 * Shared mode list for the Workbench. Each entry maps a workspace tab to its
 * dedicated mode component (resolved lazily by Workbench.svelte).
 */
export const MODES = [
  { id: 'edit', label: 'Edit' },
  { id: 'format', label: 'Format' },
  { id: 'validate', label: 'Validate' },
  { id: 'repair', label: 'Repair' },
  { id: 'compare', label: 'Compare' },
  { id: 'query', label: 'Query' },
  { id: 'csv-to-json', label: 'CSV → JSON' },
  { id: 'json-to-csv', label: 'JSON → CSV' }
]
