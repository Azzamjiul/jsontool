<script>
  import { onMount, tick } from 'svelte'
  import { goto } from '$app/navigation'
  import Icon from './Icon.svelte'
  import { tools } from '$lib/data/tools'

  export let open = false

  let query = ''
  let activeIndex = 0
  let inputEl = null
  let listEl = null

  $: filtered = tools.filter((t) => {
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return (
      t.label.toLowerCase().includes(q) ||
      t.short.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    )
  })

  $: if (activeIndex >= filtered.length) activeIndex = 0

  function close() {
    open = false
    query = ''
    activeIndex = 0
  }

  async function select(tool) {
    close()
    await tick()
    goto(tool.href)
  }

  function onKeydown(event) {
    if (open) {
      switch (event.key) {
        case 'Escape':
          event.preventDefault()
          close()
          break
        case 'ArrowDown':
          event.preventDefault()
          activeIndex = Math.min(activeIndex + 1, filtered.length - 1)
          scrollActiveIntoView()
          break
        case 'ArrowUp':
          event.preventDefault()
          activeIndex = Math.max(activeIndex - 1, 0)
          scrollActiveIntoView()
          break
        case 'Enter':
          event.preventDefault()
          if (filtered[activeIndex]) select(filtered[activeIndex])
          break
      }
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      open = true
    }
  }

  function scrollActiveIntoView() {
    queueMicrotask(() => {
      const el = listEl?.querySelector('[data-active="true"]')
      el?.scrollIntoView({ block: 'nearest' })
    })
  }

  function onInputKeydown(event) {
    // Reset selection when the user types.
    if (!['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(event.key)) {
      activeIndex = 0
    }
  }

  onMount(() => {
    if (typeof window === 'undefined') return
    window.addEventListener('keydown', onKeydown)
    return () => window.removeEventListener('keydown', onKeydown)
  })

  // Focus the input when the palette opens.
  $: if (open && inputEl) {
    tick().then(() => inputEl.focus())
  }
</script>

{#if open}
  <!-- svelte-ignore a11y-click-events-have-key-events, a11y-no-static-element-interactions -->
  <div class="palette-backdrop" on:click={close}>
    <div class="palette" on:click|stopPropagation role="dialog" aria-modal="true" aria-label="Command palette" tabindex="-1">
      <input
        bind:this={inputEl}
        bind:value={query}
        on:keydown={onInputKeydown}
        class="palette-input"
        placeholder="Jump to a tool…"
        autocomplete="off"
        spellcheck="false"
      />

      {#if filtered.length}
        <div bind:this={listEl} class="palette-list" role="listbox" aria-label="Tools">
          {#each filtered as tool, i (tool.href)}
            <button
              type="button"
              class="palette-item"
              data-active={i === activeIndex}
              role="option"
              aria-selected={i === activeIndex}
              on:mousemove={() => (activeIndex = i)}
              on:click={() => select(tool)}
            >
              <Icon name={tool.icon} />
              <span>{tool.label}</span>
              <span class="palette-item-hint">{tool.short}</span>
            </button>
          {/each}
        </div>
      {:else}
        <div class="palette-empty">No tools match "{query}"</div>
      {/if}
    </div>
  </div>
{/if}
