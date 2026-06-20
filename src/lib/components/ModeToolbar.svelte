<script>
  import Button from './ui/Button.svelte'

  export let modes = []
  export let mode = ''
  export let onModeChange = () => {}
  export let onRun = () => {}
  export let onCopy = () => {}
  export let onClear = () => {}
  export let onSample = () => {}
  export let showSample = true
</script>

<div class="stack">
  <div class="toolbar cluster-between">
    <div class="tabs" role="tablist" aria-label="Workspace mode">
      {#each modes as item}
        <button
          type="button"
          role="tab"
          aria-selected={mode === item.id}
          data-active={mode === item.id}
          class="tab"
          on:click={() => onModeChange(item.id)}
        >
          {item.label}
        </button>
      {/each}
    </div>

    <div class="toolbar">
      <Button variant="primary" size="sm" icon="play" on:click={onRun}>Run</Button>
      {#if showSample}
        <Button variant="ghost" size="sm" icon="sample" on:click={onSample}>Sample</Button>
      {/if}
      <Button variant="ghost" size="sm" icon="copy" iconOnly label="Copy output" on:click={onCopy} />
      <Button variant="ghost" size="sm" icon="trash" iconOnly label="Clear" on:click={onClear} />
    </div>
  </div>
</div>
