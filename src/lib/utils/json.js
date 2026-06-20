import { diffLines } from 'diff'
import { JSONPath } from 'jsonpath-plus'
import { jsonrepair } from 'jsonrepair'
import Papa from 'papaparse'

export function deepClone(value) {
  return value === undefined ? value : structuredClone(value)
}

export function prettyJson(value) {
  return JSON.stringify(value, null, 2)
}

export function compactJson(value) {
  return JSON.stringify(value)
}

export function safeParseJson(text) {
  if (!text.trim()) {
    return { ok: false, error: 'Input is empty' }
  }

  try {
    return { ok: true, value: JSON.parse(text) }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Unable to parse JSON'
    }
  }
}

export function repairJsonText(text) {
  return jsonrepair(text)
}

export function diffText(left, right) {
  return diffLines(left, right)
    .map((part) => {
      const prefix = part.added ? '+ ' : part.removed ? '- ' : '  '
      return part.value
        .split('\n')
        .filter(Boolean)
        .map((line) => `${prefix}${line}`)
        .join('\n')
    })
    .join('\n')
    .trim()
}

/**
 * Structured line-by-line diff for GitHub-style colored rendering.
 * Returns an array of { type: 'add' | 'remove' | 'context', text } entries,
 * one per changed/unchanged line. Built on top of `diffLines`.
 */
export function diffStructured(left, right) {
  const parts = diffLines(left, right)
  const lines = []
  for (const part of parts) {
    const type = part.added ? 'add' : part.removed ? 'remove' : 'context'
    for (const text of part.value.split('\n')) {
      if (text === '' && (part.added || part.removed)) continue
      if (text === '') continue
      lines.push({ type, text })
    }
  }
  return lines
}

export function runJsonPath(json, expression) {
  return JSONPath({
    path: expression,
    json
  })
}

export function csvToJson(csvText) {
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true
  })

  if (result.errors?.length) {
    const first = result.errors[0]
    throw new Error(first.message || 'CSV parsing failed')
  }

  return result.data
}

export function jsonToCsv(value) {
  const rows = Array.isArray(value) ? value : [value]
  return Papa.unparse(rows, {
    quotes: false,
    skipEmptyLines: true
  })
}

export function normalizeContent(content, fallback = {}) {
  if (content && typeof content === 'object') {
    if ('json' in content || 'text' in content) {
      return deepClone(content)
    }
  }

  return { json: deepClone(fallback) }
}

export function contentToText(content) {
  if (!content) return ''
  if ('text' in content && typeof content.text === 'string') return content.text
  if ('json' in content) return prettyJson(content.json)
  return ''
}

export function contentToJson(content) {
  if (!content) return undefined
  if ('json' in content) return content.json
  if ('text' in content) {
    const parsed = safeParseJson(content.text)
    return parsed.ok ? parsed.value : undefined
  }
  return undefined
}

export function bytesForText(value) {
  return new TextEncoder().encode(value).length
}
