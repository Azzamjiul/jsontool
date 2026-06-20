/**
 * Per-mode usage guides shown in the Workbench / tool routes.
 * Each entry: { title, steps: string[] }. Guides are collapsible and their
 * hidden state is persisted in workspace.ui.guidesHidden (shown by default).
 */
export const guides = {
  edit: {
    title: 'Edit JSON',
    steps: [
      'Edit your document in the input editor on the left.',
      'Switch between text, tree and table modes using the tabs above the editor.',
      'Run to normalize and preview the parsed result on the right.'
    ]
  },
  format: {
    title: 'Format JSON',
    steps: [
      'Paste or edit JSON in the input editor.',
      'Pretty format indents with 2 spaces; Compact collapses to a single line.',
      'The formatted result replaces the output editor.'
    ]
  },
  validate: {
    title: 'Validate against a schema',
    steps: [
      'Write or paste a JSON Schema in the Schema editor.',
      'Edit the document you want to validate on the right.',
      'Validate now reports whether the document matches the schema.'
    ]
  },
  repair: {
    title: 'Repair broken JSON',
    steps: [
      'Paste malformed JSON — trailing commas, unquoted keys, single quotes all work.',
      'Run Repair to fix the syntax automatically.',
      'The repaired, valid JSON appears on the right.'
    ]
  },
  compare: {
    title: 'Compare two documents',
    steps: [
      'Put the two JSON documents in the Left and Right editors.',
      'Run Compare to produce a GitHub-style line diff.',
      'Toggle Horizontal / Vertical input layout next to the diff output.'
    ]
  },
  query: {
    title: 'Query with JSONPath',
    steps: [
      'Enter a JSONPath expression, e.g. $.items[*] or $.nested.object.',
      'Run query to extract matching values from the source document.',
      'The result count is shown in the status bar.'
    ]
  },
  'csv-to-json': {
    title: 'Convert CSV to JSON',
    steps: [
      'Paste CSV with a header row in the CSV input area.',
      'Run Convert to parse rows into JSON objects.',
      'Each row becomes an object keyed by the header.'
    ]
  },
  'json-to-csv': {
    title: 'Convert JSON to CSV',
    steps: [
      'Provide an array of objects in the JSON input editor.',
      'Run Convert to flatten the objects into CSV.',
      'Object keys become the CSV header row.'
    ]
  }
}
