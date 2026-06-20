<script>
  import Icon from '../Icon.svelte'

  /**
   * Landing-page tool card: icon + title + description, links to a route.
   * Usage: <ToolCard href="/format/" icon="format" title="Format" desc="…" />
   */
  export let href = ''
  export let icon = 'sparkle'
  export let title = ''
  export let desc = ''
</script>

<a class="tool-card" {href}>
  <span class="tool-card-icon">
    <Icon name={icon} />
  </span>
  <h3>{title}</h3>
  <p>{desc}</p>
</a>
