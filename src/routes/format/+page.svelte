<script>
  import ToolFrame from '$lib/components/ToolFrame.svelte'
  import JsonEditorHost from '$lib/components/JsonEditorHost.svelte'
  import EmptyState from '$lib/components/EmptyState.svelte'
  import Button from '$lib/components/ui/Button.svelte'
  import Callout from '$lib/components/ui/Callout.svelte'
  import { workspace } from '$lib/stores/workspace'
  import { compactJson, prettyJson, safeParseJson, deepClone } from '$lib/utils/json'
  import { sampleDocument } from '$lib/data/sample'

  let content = deepClone($workspace.document.content) || { json: deepClone(sampleDocument) }
  if (!('json' in content) && !('text' in content)) content = { json: deepClone(sampleDocument) }

  let resultContent = { json: {} }
  let resultMode = 'text'
  let hasResult = false
  let error = ''

  function getInputText() {
    return 'json' in content ? prettyJson(content.json) : content.text || ''
  }

  function formatJson() {
    const parsed = safeParseJson(getInputText())
    if (!parsed.ok) {
      error = parsed.error
      hasResult = false
      return
    }
    resultContent = { json: parsed.value }
    resultMode = 'text'
    hasResult = true
    error = ''
    workspace.setDocumentContent({ json: parsed.value })
  }

  function compactOutput() {
    const parsed = safeParseJson(getInputText())
    if (!parsed.ok) {
      error = parsed.error
      hasResult = false
      return
    }
    resultContent = { text: compactJson(parsed.value) }
    resultMode = 'text'
    hasResult = true
    error = ''
  }
</script>

<svelte:head>
  <title>Format | JSON Suite</title>
</svelte:head>

<ToolFrame
  guide="format"
  eyebrow="Formatter"
  title="Format JSON"
  description="Pretty-print or compact a JSON document with one click."
>
  <div class="toolbar">
    <Button variant="primary" size="sm" icon="format" on:click={formatJson}>Pretty format</Button>
    <Button variant="ghost" size="sm" on:click={compactOutput}>Compact</Button>
  </div>

  <div class="grid-split grid-split--fill">
    <div class="field">
      <span class="section-label">Input JSON</span>
      <JsonEditorHost bind:content fill={true} navigationBar={false} />
    </div>

    <div class="field">
      <span class="section-label">Formatted output</span>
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
        <EmptyState icon="format" title="No output yet" hint="Run Pretty format or Compact to see the result." />
      {/if}
    </div>
  </div>

  {#if error}
    <Callout variant="danger">{error}</Callout>
  {/if}
</ToolFrame>
