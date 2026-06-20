<script>
  import { onMount } from 'svelte'
  import 'svelte-jsoneditor/themes/jse-theme-dark.css'

  export let content = { json: {} }
  export let mode = 'text'
  export let readOnly = false
  export let validator = undefined
  export let queryLanguages = undefined
  export let queryLanguageId = undefined
  export let mainMenuBar = true
  export let navigationBar = false
  export let indentation = 2
  export let selection = undefined
  export let fill = false

  let Editor = null

  onMount(async () => {
    const mod = await import('svelte-jsoneditor')
    Editor = mod.JSONEditor
  })
</script>

<div class:editor-frame--fill={fill} class="editor-frame jse-theme-dark">
  {#if Editor}
    <svelte:component
      this={Editor}
      bind:content
      bind:selection
      {mode}
      {readOnly}
      {validator}
      {queryLanguages}
      {queryLanguageId}
      {mainMenuBar}
      {navigationBar}
      {indentation}
    />
  {:else}
    <div class="editor-loading">Loading JSON editor…</div>
  {/if}
</div>
