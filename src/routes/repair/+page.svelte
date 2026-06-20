<script>
  import ToolFrame from '$lib/components/ToolFrame.svelte'
  import JsonEditorHost from '$lib/components/JsonEditorHost.svelte'
  import EmptyState from '$lib/components/EmptyState.svelte'
  import Button from '$lib/components/ui/Button.svelte'
  import Callout from '$lib/components/ui/Callout.svelte'
  import { workspace } from '$lib/stores/workspace'
  import { repairJsonText, safeParseJson } from '$lib/utils/json'

  let inputContent = {
    text: `{
  "name": "Broken JSON",
  "items": [1,2,3,]
}`
  }
  let resultContent = { json: {} }
  let resultMode = 'text'
  let hasResult = false
  let error = ''

  function getInputText() {
    return 'text' in inputContent ? inputContent.text : ''
  }

  function repairNow() {
    try {
      const repaired = repairJsonText(getInputText())
      const parsed = safeParseJson(repaired)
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
    } catch (reason) {
      error = reason instanceof Error ? reason.message : 'Unable to repair JSON'
      hasResult = false
    }
  }

</script>

<svelte:head>
  <title>Repair | JSON Suite</title>
</svelte:head>

<ToolFrame
  guide="repair"
  eyebrow="Repair"
  title="Repair broken JSON"
  description="Fix trailing commas, quoting problems and other common JSON syntax issues."
>
  <div class="toolbar">
    <Button variant="primary" size="sm" icon="repair" on:click={repairNow}>Repair JSON</Button>
  </div>

  <div class="grid-split grid-split--fill">
    <div class="field">
      <span class="section-label">Broken JSON</span>
      <JsonEditorHost bind:content={inputContent} mode="text" fill={true} navigationBar={false} />
    </div>

    <div class="field">
      <span class="section-label">Repaired JSON</span>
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
        <EmptyState icon="repair" title="No output yet" hint="Run Repair to fix malformed JSON." />
      {/if}
    </div>
  </div>

  {#if error}
    <Callout variant="danger">{error}</Callout>
  {/if}
</ToolFrame>
