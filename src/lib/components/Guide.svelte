<script>
  import Icon from './Icon.svelte'
  import { guides } from '$lib/data/guides'
  import { workspace } from '$lib/stores/workspace'

  /**
   * Collapsible per-mode usage guide. Shown by default; the hidden state is
   * persisted in workspace.ui.guidesHidden so hiding it sticks across reloads.
   * Usage: <Guide mode="format" />
   */
  export let mode = ''

  const guide = guides[mode]
  // Visible unless explicitly hidden for this mode in the persisted store.
  $: hidden = !!($workspace.ui?.guidesHidden || {})[mode]

  function toggle() {
    workspace.setGuideHidden(mode, !hidden)
  }
</script>

{#if guide}
  <div class="guide">
    <button type="button" class="guide-summary" on:click={toggle} aria-expanded={!hidden}>
      <span class="guide-summary-text">
        <Icon name="sparkle" size={14} />
        How to use {guide.title}
      </span>
      <span class="guide-chev" class:rotated={!hidden} aria-hidden="true">
        <Icon name="arrowDown" size={14} />
      </span>
    </button>
    {#if !hidden}
      <ol class="guide-steps">
        {#each guide.steps as step}
          <li>{step}</li>
        {/each}
      </ol>
    {/if}
  </div>
{/if}
