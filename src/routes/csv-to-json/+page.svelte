<script>
  import ToolFrame from '$lib/components/ToolFrame.svelte'
  import JsonEditorHost from '$lib/components/JsonEditorHost.svelte'
  import EmptyState from '$lib/components/EmptyState.svelte'
  import Button from '$lib/components/ui/Button.svelte'
  import Callout from '$lib/components/ui/Callout.svelte'
  import { workspace } from '$lib/stores/workspace'
  import { csvToJson, prettyJson } from '$lib/utils/json'

  let csvText = $workspace.csv.inputText || 'name,score\nAda,98\nLin,100'
  let resultContent = { json: {} }
  let resultMode = 'text'
  let hasResult = false
  let error = ''

  function convert() {
    try {
      const result = csvToJson(csvText)
      resultContent = { json: result }
      resultMode = 'text'
      hasResult = true
      error = ''
      workspace.setCsvOutput(prettyJson(result))
      workspace.setDocumentContent({ json: result })
    } catch (reason) {
      error = reason instanceof Error ? reason.message : 'Unable to convert CSV'
      hasResult = false
    }
  }

  $: workspace.setCsvInput(csvText)
</script>

<svelte:head>
  <title>CSV to JSON | JSON Suite</title>
</svelte:head>

<ToolFrame
  guide="csv-to-json"
  eyebrow="Converter"
  title="CSV to JSON"
  description="Parse CSV with a header row into structured JSON objects."
>
  <div class="toolbar">
    <Button variant="primary" size="sm" icon="csvToJson" on:click={convert}>Convert to JSON</Button>
  </div>

  <div class="grid-split grid-split--fill">
    <div class="field">
      <span class="section-label">CSV input</span>
      <textarea class="textarea full-h" bind:value={csvText} spellcheck="false"></textarea>
    </div>

    <div class="field">
      <span class="section-label">JSON output</span>
      {#if hasResult}
        <JsonEditorHost
          bind:content={resultContent}
          bind:mode={resultMode}
          readOnly={true}
          fill={true}
          mainMenuBar={true}
          navigationBar={false}
        />
      {:else}
        <EmptyState icon="csvToJson" title="No output yet" hint="Paste CSV and run Convert to see the structured JSON." />
      {/if}
    </div>
  </div>

  {#if error}
    <Callout variant="danger">{error}</Callout>
  {/if}

  <Callout variant="info" title="Example">
    <pre class="mono">name,score
Ada,98
Lin,100</pre>
  </Callout>
</ToolFrame>
