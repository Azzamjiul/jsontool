<script>
  import ToolFrame from '$lib/components/ToolFrame.svelte'
  import JsonEditorHost from '$lib/components/JsonEditorHost.svelte'
  import EmptyState from '$lib/components/EmptyState.svelte'
  import Button from '$lib/components/ui/Button.svelte'
  import Callout from '$lib/components/ui/Callout.svelte'
  import { workspace } from '$lib/stores/workspace'
  import { jsonToCsv, prettyJson, safeParseJson, deepClone } from '$lib/utils/json'
  import { sampleDocument } from '$lib/data/sample'

  let content = { json: deepClone(sampleDocument) }
  let csvOutput = ''
  let error = ''

  function getInputText() {
    return 'json' in content ? prettyJson(content.json) : content.text || ''
  }

  function convert() {
    const parsed = safeParseJson(getInputText())
    if (!parsed.ok) {
      error = parsed.error
      csvOutput = ''
      return
    }
    try {
      csvOutput = jsonToCsv(parsed.value)
      error = ''
      workspace.setCsvOutput(csvOutput)
    } catch (reason) {
      csvOutput = ''
      error = reason instanceof Error ? reason.message : 'Unable to convert JSON'
    }
  }
</script>

<svelte:head>
  <title>JSON to CSV | JSON Suite</title>
</svelte:head>

<ToolFrame
  guide="json-to-csv"
  eyebrow="Converter"
  title="JSON to CSV"
  description="Convert an array of JSON objects into a clean CSV export."
>
  <div class="toolbar">
    <Button variant="primary" size="sm" icon="jsonToCsv" on:click={convert}>Convert to CSV</Button>
  </div>

  <div class="grid-split grid-split--fill">
    <div class="field">
      <span class="section-label">JSON input</span>
      <JsonEditorHost bind:content fill={true} navigationBar={false} />
    </div>

    <div class="field">
      <span class="section-label">CSV output</span>
      {#if csvOutput}
        <textarea class="textarea full-h" readonly bind:value={csvOutput} spellcheck="false"></textarea>
      {:else}
        <EmptyState icon="jsonToCsv" title="No output yet" hint="Run Convert to flatten JSON objects into CSV." />
      {/if}
    </div>
  </div>

  {#if error}
    <Callout variant="danger">{error}</Callout>
  {/if}
</ToolFrame>
