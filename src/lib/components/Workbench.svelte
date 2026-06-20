<script>
  import { onMount } from 'svelte'
  import Ajv from 'ajv'
  import { createAjvValidator } from 'svelte-jsoneditor'
  import JsonEditorHost from '$lib/components/JsonEditorHost.svelte'
  import ModeToolbar from '$lib/components/ModeToolbar.svelte'
  import EmptyState from '$lib/components/EmptyState.svelte'
  import Guide from '$lib/components/Guide.svelte'
  import Callout from '$lib/components/ui/Callout.svelte'
  import { MODES } from './modes'
  import { sampleDocument, sampleSchema } from '$lib/data/sample'
  import { workspace } from '$lib/stores/workspace'
  import {
    contentToText,
    contentToJson,
    csvToJson,
    deepClone,
    diffStructured,
    jsonToCsv,
    normalizeContent,
    prettyJson,
    repairJsonText,
    runJsonPath,
    safeParseJson
  } from '$lib/utils/json'

  let mode = 'edit'
  let hydrated = false

  // ---- Shared state ----
  let documentMode = $workspace.document.mode || 'text'
  let content = normalizeContent($workspace.document.content, sampleDocument)
  // Per-mode results: keyed by mode id, each entry is the last output for that
  // tab. Switching tabs just swaps which entry is shown — no reset.
  let results = $workspace.results || {}
  let validator = undefined

  // ---- Derived view state for the active mode ----
  $: current = results[mode] || null
  $: hasResult = !!current?.hasResult
  $: outputText = current?.outputText || ''
  $: reportText = current?.reportText || ''
  $: resultContent = current?.resultContent || { json: {} }
  $: resultMode = current?.resultMode || 'text'
  $: diffLines = current?.diffLines || []

  let schemaContent = { text: $workspace.schemaText || JSON.stringify(sampleSchema, null, 2) }
  let compareLeftContent = {
    text: $workspace.compare.leftText || JSON.stringify(sampleDocument, null, 2)
  }
  let compareRightContent = {
    text:
      $workspace.compare.rightText ||
      JSON.stringify({ ...sampleDocument, number: 456, status: 'changed' }, null, 2)
  }
  let queryText = $workspace.query.expression || '$.nested.object'
  let csvText = $workspace.csv.inputText || 'name,score\nAda,98\nLin,100'
  $: compareLayout = $workspace.ui?.compareLayout || 'horizontal'

  function textOf(content) {
    return 'text' in content ? content.text : 'json' in content ? prettyJson(content.json) : ''
  }

  onMount(() => {
    hydrated = true
  })

  // ---- Persist shared state to workspace ----
  $: if (hydrated) {
    workspace.setDocumentContent(content)
    workspace.setDocumentMode(documentMode)
    workspace.setSchemaText(textOf(schemaContent))
    workspace.setCompareLeft(textOf(compareLeftContent))
    workspace.setCompareRight(textOf(compareRightContent))
    workspace.setQueryExpression(queryText)
    workspace.setCsvInput(csvText)
    workspace.setCsvMode(mode)
  }

  // ---- Validator rebuild for validate mode ----
  $: if (mode === 'validate') {
    const parsed = safeParseJson(textOf(schemaContent))
    if (parsed.ok) {
      try {
        validator = createAjvValidator({ schema: parsed.value })
      } catch {
        validator = undefined
      }
    } else {
      validator = undefined
    }
  } else {
    validator = undefined
  }

  // ---- Result helpers ----
  // Write the active mode's result entry and persist it to the workspace store.
  function commit(partial) {
    const entry = { ...(results[mode] || {}), ...partial }
    results = { ...results, [mode]: entry }
    workspace.setResult(mode, entry)
  }

  function clearResult() {
    results = { ...results, [mode]: {} }
    workspace.setResult(mode, {})
  }

  function setJsonResult(value, note = '') {
    commit({
      hasResult: true,
      outputText: '',
      reportText: note,
      resultContent: { json: deepClone(value) },
      resultMode: 'text'
    })
  }

  function setTextResult(value, note = '') {
    commit({
      hasResult: false,
      outputText: value,
      reportText: note,
      resultContent: { json: {} },
      resultMode: 'text'
    })
  }

  function emptyHint() {
    const hints = {
      edit: 'Run to inspect the normalized JSON result.',
      format: 'Run to format the current JSON.',
      repair: 'Run to repair malformed JSON.',
      validate: 'Run validation to populate the result pane.',
      query: 'Run a query to inspect the extracted result.',
      'csv-to-json': 'Run to convert CSV rows into JSON.',
      'json-to-csv': 'Run to generate CSV output.',
      compare: ''
    }
    return hints[mode] || 'Result will appear here.'
  }

  function setMode(nextMode) {
    mode = nextMode
    // No reset — each tab keeps its own last result in `results[mode]`.
  }

  function loadSample() {
    content = { json: deepClone(sampleDocument) }
    documentMode = 'text'
    schemaContent = { text: JSON.stringify(sampleSchema, null, 2) }
    compareLeftContent = { text: JSON.stringify(sampleDocument, null, 2) }
    compareRightContent = {
      text: JSON.stringify({ ...sampleDocument, number: 456, status: 'changed' }, null, 2)
    }
    queryText = '$.nested.object'
    csvText = 'name,score\nAda,98\nLin,100'
    results = {}
    workspace.clearAllResults()
  }

  async function copyOutput() {
    let text = reportText
    if (hasResult) text = contentToText(resultContent)
    else if (outputText) text = outputText
    if (!text) return
    await navigator.clipboard.writeText(text)
  }

  function clearCurrent() {
    content = { json: {} }
    documentMode = 'text'
    schemaContent = { text: JSON.stringify(sampleSchema, null, 2) }
    compareLeftContent = { text: '' }
    compareRightContent = { text: '' }
    queryText = '$'
    csvText = ''
    clearResult()
  }

  // ---- Execute (dispatch by mode) ----
  function executeMode() {
    const currentText = contentToText(content)

    if (mode === 'edit') return runEdit(currentText)
    if (mode === 'format') return runFormat(currentText)
    if (mode === 'validate') return runValidate(currentText)
    if (mode === 'repair') return runRepair(currentText)
    if (mode === 'compare') return runCompare()
    if (mode === 'query') return runQuery(currentText)
    if (mode === 'csv-to-json') return runCsvToJson()
    if (mode === 'json-to-csv') return runJsonToCsv(currentText)
  }

  function runEdit(currentText) {
    const parsed = safeParseJson(currentText)
    if (!parsed.ok) return fail(parsed.error)
    setJsonResult(parsed.value, 'Normalized current JSON document.')
  }

  function runFormat(currentText) {
    const parsed = safeParseJson(currentText)
    if (!parsed.ok) return fail(parsed.error)
    const formatted = JSON.parse(prettyJson(parsed.value))
    setJsonResult(formatted, 'Formatted current JSON.')
    workspace.setDocumentContent({ json: formatted })
  }

  function runValidate(currentText) {
    const schema = safeParseJson(textOf(schemaContent))
    const data = safeParseJson(currentText)
    if (!schema.ok) return fail(`Schema error: ${schema.error}`)
    if (!data.ok) return fail(`Document error: ${data.error}`)
    const ajv = new Ajv({ allErrors: true, strict: false })
    const validate = ajv.compile(schema.value)
    if (validate(data.value)) {
      setJsonResult(data.value, 'Document is valid against the schema.')
      workspace.setDocumentContent({ json: data.value })
    } else {
      fail(
        (validate.errors || [])
          .map((e) => `${e.instancePath || '/'}: ${e.message || 'validation error'}`)
          .join('\n')
      )
    }
  }

  function runRepair(currentText) {
    try {
      const repairedText = repairJsonText(currentText)
      const parsed = safeParseJson(repairedText)
      if (!parsed.ok) return fail(parsed.error)
      setJsonResult(parsed.value, 'Repaired JSON text.')
      workspace.setDocumentContent({ json: parsed.value })
    } catch (error) {
      fail(error instanceof Error ? error.message : 'Unable to repair JSON')
    }
  }

  function runCompare() {
    const left = safeParseJson(textOf(compareLeftContent))
    const right = safeParseJson(textOf(compareRightContent))
    if (!left.ok || !right.ok) return fail(left.ok ? right.error : left.error)
    const lines = diffStructured(prettyJson(left.value), prettyJson(right.value))
    commit({
      hasResult: false,
      outputText: '',
      reportText: lines.length ? 'Comparison ready.' : 'No textual differences.',
      resultContent: { json: {} },
      resultMode: 'text',
      diffLines: lines
    })
  }

  function runQuery(currentText) {
    const parsed = safeParseJson(currentText)
    if (!parsed.ok) return fail(parsed.error)
    try {
      const result = runJsonPath(parsed.value, queryText)
      const note = Array.isArray(result)
        ? result.length
          ? `Query returned ${result.length} match(es).`
          : 'Query returned no matches.'
        : 'Query executed.'
      setJsonResult(result, note)
    } catch (error) {
      fail(error instanceof Error ? error.message : 'Unable to run query')
    }
  }

  function runCsvToJson() {
    try {
      const parsed = csvToJson(csvText)
      setJsonResult(parsed, 'CSV converted to JSON.')
      workspace.setCsvOutput(prettyJson(parsed))
    } catch (error) {
      fail(error instanceof Error ? error.message : 'Unable to convert CSV')
    }
  }

  function runJsonToCsv(currentText) {
    const parsed = safeParseJson(currentText)
    if (!parsed.ok) return fail(parsed.error)
    try {
      const csvOutput = jsonToCsv(parsed.value)
      setTextResult(csvOutput, 'JSON converted to CSV.')
      workspace.setCsvOutput(csvOutput)
    } catch (error) {
      fail(error instanceof Error ? error.message : 'Unable to convert JSON')
    }
  }

  function fail(message) {
    commit({
      hasResult: false,
      outputText: '',
      reportText: message,
      resultContent: { json: {} },
      resultMode: 'text'
    })
  }

  // ---- Per-mode result label ----
  function resultLabel() {
    if (mode === 'validate') return 'Document'
    if (mode === 'json-to-csv') return 'CSV output'
    return 'Output'
  }
</script>

<section class="page page--full stack">
  <ModeToolbar
    {mode}
    modes={MODES}
    onModeChange={setMode}
    onRun={executeMode}
    onCopy={copyOutput}
    onClear={clearCurrent}
    onSample={loadSample}
  />

  <Guide {mode} />

  {#if mode === 'compare'}
    <!-- COMPARE: two JSON editors + GitHub-style line diff -->
    <div class="grid-split" class:grid-split--vertical={compareLayout === 'vertical'}>
      <div class="field">
        <span class="section-label">Left JSON</span>
        <JsonEditorHost
          bind:content={compareLeftContent}
          mode="text"
          fill={true}
          navigationBar={false}
        />
      </div>
      <div class="field">
        <span class="section-label">Right JSON</span>
        <JsonEditorHost
          bind:content={compareRightContent}
          mode="text"
          fill={true}
          navigationBar={false}
        />
      </div>
    </div>

    <div class="field">
      <div class="field-head">
        <span class="section-label">Diff</span>
        <div class="segmented" role="group" aria-label="Compare layout">
          <button
            type="button"
            class="segmented-btn"
            class:active={compareLayout === 'horizontal'}
            aria-pressed={compareLayout === 'horizontal'}
            on:click={() => workspace.setCompareLayout('horizontal')}
          >Horizontal</button>
          <button
            type="button"
            class="segmented-btn"
            class:active={compareLayout === 'vertical'}
            aria-pressed={compareLayout === 'vertical'}
            on:click={() => workspace.setCompareLayout('vertical')}
          >Vertical</button>
        </div>
      </div>
      {#if diffLines.length}
        <div class="diff" role="table" aria-label="Line diff">
          {#each diffLines as line, i (i)}
            <div class="diff-row diff-{line.type}">
              <span class="diff-gutter">{line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}</span>
              <span class="diff-text">{line.text}</span>
            </div>
          {/each}
        </div>
      {:else}
        <EmptyState
          icon="compare"
          title="No diff yet"
          hint="Run compare to inspect textual differences between both documents."
        />
      {/if}
    </div>
  {:else}
    <!-- All other modes: input editor on the left, output on the right -->
    <div class="grid-split grid-split--fill">
      <div class="field">
        <span class="section-label">
          {#if mode === 'validate'}Schema
          {:else if mode === 'csv-to-json'}CSV input
          {:else if mode === 'query'}Source
          {:else}Input{/if}
        </span>

        {#if mode === 'csv-to-json'}
          <textarea class="textarea full-h" bind:value={csvText} spellcheck="false"></textarea>
        {:else if mode === 'validate'}
          <JsonEditorHost
            bind:content={schemaContent}
            mode="text"
            fill={true}
            navigationBar={false}
          />
        {:else if mode === 'query'}
          <div class="stack-sm full-h">
            <JsonEditorHost
              bind:content
              bind:mode={documentMode}
              fill={true}
              navigationBar={false}
            />
            <input class="input" bind:value={queryText} placeholder="$.items[*]" />
          </div>
        {:else}
          <JsonEditorHost
            bind:content
            bind:mode={documentMode}
            bind:validator
            fill={true}
            navigationBar={false}
          />
        {/if}
      </div>

      <div class="field">
        <span class="section-label">{resultLabel()}</span>

        {#if mode === 'json-to-csv'}
          <textarea class="textarea full-h" value={outputText} readonly spellcheck="false"></textarea>
        {:else if hasResult}
          <JsonEditorHost
            content={resultContent}
            mode={resultMode}
            readOnly={true}
            fill={true}
            mainMenuBar={true}
            navigationBar={false}
          />
        {:else}
          <EmptyState icon="inbox" title="No result yet" hint={emptyHint()} />
        {/if}
      </div>
    </div>
  {/if}

  {#if reportText}
    <Callout
      variant={hasResult ? 'success' : reportText.toLowerCase().includes('error') ? 'danger' : 'default'}
    >
      {reportText}
    </Callout>
  {/if}
</section>
