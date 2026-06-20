<script>
  import ToolFrame from '$lib/components/ToolFrame.svelte'
  import JsonEditorHost from '$lib/components/JsonEditorHost.svelte'
  import EmptyState from '$lib/components/EmptyState.svelte'
  import Button from '$lib/components/ui/Button.svelte'
  import Callout from '$lib/components/ui/Callout.svelte'
  import { workspace } from '$lib/stores/workspace'
  import { diffStructured, prettyJson, safeParseJson } from '$lib/utils/json'

  // Editors bind to { text } content objects; we mirror the text back to the
  // persisted workspace store for the next reload.
  let leftContent = { text: $workspace.compare.leftText || '' }
  let rightContent = { text: $workspace.compare.rightText || '' }
  let diffLines = []
  let hasDiff = false
  let error = ''
  $: compareLayout = $workspace.ui?.compareLayout || 'horizontal'

  function textOf(content) {
    return 'text' in content ? content.text : 'json' in content ? prettyJson(content.json) : ''
  }

  function runCompare() {
    const left = safeParseJson(textOf(leftContent))
    const right = safeParseJson(textOf(rightContent))
    if (!left.ok || !right.ok) {
      error = left.ok ? right.error : left.error
      hasDiff = false
      diffLines = []
      return
    }
    diffLines = diffStructured(prettyJson(left.value), prettyJson(right.value))
    hasDiff = diffLines.length > 0
    error = ''
  }

  $: workspace.setCompareLeft(textOf(leftContent))
  $: workspace.setCompareRight(textOf(rightContent))
</script>

<svelte:head>
  <title>Compare | JSON Suite</title>
</svelte:head>

<ToolFrame
  guide="compare"
  eyebrow="Diff"
  title="Compare JSON"
  description="Keep two documents side by side, normalise them and show a GitHub-style line diff."
>
  <div class="toolbar">
    <Button variant="primary" size="sm" icon="compare" on:click={runCompare}>Compare</Button>
  </div>

  <div class="grid-split" class:grid-split--vertical={compareLayout === 'vertical'}>
    <div class="field">
      <span class="section-label">Left JSON</span>
      <JsonEditorHost bind:content={leftContent} mode="text" fill={true} navigationBar={false} />
    </div>
    <div class="field">
      <span class="section-label">Right JSON</span>
      <JsonEditorHost bind:content={rightContent} mode="text" fill={true} navigationBar={false} />
    </div>
  </div>

  {#if error}
    <Callout variant="danger">{error}</Callout>
  {/if}

  <div class="field">
    <div class="field-head">
      <span class="section-label">Diff output</span>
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
    {#if hasDiff}
      <div class="diff" role="table" aria-label="Line diff">
        {#each diffLines as line, i (i)}
          <div class="diff-row diff-{line.type}">
            <span class="diff-gutter">{line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}</span>
            <span class="diff-text">{line.text}</span>
          </div>
        {/each}
      </div>
    {:else}
      <EmptyState icon="compare" title="No diff yet" hint="Run compare to inspect textual differences between both documents." />
    {/if}
  </div>
</ToolFrame>
