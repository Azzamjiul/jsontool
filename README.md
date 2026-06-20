# JSON Suite

A static SvelteKit JSON editor suite for browser-first editing, validation, repair, comparison, querying, and CSV conversion.

## Stack

- SvelteKit static
- `svelte-jsoneditor`
- `Ajv`
- `jsonrepair`
- `JSONPath-Plus`
- `Papa Parse`

## Routes

- `/` landing page
- `/editor` primary workspace
- `/format` pretty-print and compact JSON
- `/validate` JSON Schema validation
- `/repair` malformed JSON repair
- `/compare` JSON diff view
- `/query` JSONPath query playground
- `/csv-to-json`
- `/json-to-csv`

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The production build is static and ready for Netlify.
