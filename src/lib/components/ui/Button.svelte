<script>
  import Icon from '../Icon.svelte'

  /**
   * Polymorphic-ish button. Renders an <a> when `href` is set, else <button>.
   * Usage:
   *   <Button variant="primary" size="sm" onclick={fn}>Run</Button>
   *   <Button href="/editor/" variant="ghost">Open</Button>
   *   <Button icon="play">Run</Button>
   *   <Button icon="copy" iconOnly label="Copy" onclick={copy} />
   */
  export let variant = 'default' // 'default' | 'primary' | 'ghost' | 'danger'
  export let size = 'md' // 'sm' | 'md'
  export let icon = '' // icon name (optional)
  export let iconOnly = false // square icon button, no label
  export let label = '' // accessible label for icon-only buttons
  export let href = ''
  export let type = 'button'
  export let disabled = false
  export let target = ''

  const classes = [
    'btn',
    `btn-${variant === 'default' ? 'ghost' : variant}`,
    size === 'sm' ? 'btn-sm' : '',
    iconOnly ? 'btn-icon' : ''
  ]
    .filter(Boolean)
    .join(' ')
</script>

{#if href}
  <a {href} {target} class={classes} on:click {...$$restProps}>
    {#if icon}<Icon name={icon} size={size === 'sm' ? 13 : 15} />{/if}
    {#if !iconOnly}<slot />{/if}
  </a>
{:else}
  <button {type} {disabled} class={classes} aria-label={label || undefined} on:click {...$$restProps}>
    {#if icon}<Icon name={icon} size={size === 'sm' ? 13 : 15} />{/if}
    {#if !iconOnly}<slot />{/if}
  </button>
{/if}
