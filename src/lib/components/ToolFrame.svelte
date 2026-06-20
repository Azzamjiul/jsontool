<script>
  import Button from './ui/Button.svelte'
  import Guide from './Guide.svelte'

  /**
   * Page shell for individual tool routes. Renders eyebrow/title/description header
   * plus optional action buttons and a default slot for the tool body.
   *
   * @property {string} eyebrow       - small uppercase label above the title
   * @property {string} title         - page H1
   * @property {string} description   - lede under the title
   * @property {Array}  actions       - [{ href, label, variant?, icon? }]
   * @property {string} guide         - mode id to show a collapsible usage guide
   */
  export let eyebrow = ''
  export let title = ''
  export let description = ''
  export let actions = []
  export let guide = ''
</script>

<div class="page page--full">
  <section class="stack">
    <header class="cluster-between" style="gap: var(--space-4); flex-wrap: wrap">
      <div class="stack-sm">
        {#if eyebrow}
          <p class="eyebrow">{eyebrow}</p>
        {/if}
        <h1 style="font-size: var(--text-3xl); margin-top: var(--space-2)">{title}</h1>
        {#if description}
          <p class="lede">{description}</p>
        {/if}
      </div>

      {#if actions?.length}
        <div class="toolbar">
          {#each actions as action}
            <Button
              variant={action.variant || 'primary'}
              size="sm"
              href={action.href}
              icon={action.icon || ''}
            >
              {action.label}
            </Button>
          {/each}
        </div>
      {/if}
    </header>

    {#if guide}
      <Guide mode={guide} />
    {/if}

    <slot />
  </section>
</div>
