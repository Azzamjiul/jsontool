<script>
  import Icon from '../Icon.svelte'

  /**
   * Status callout. variant controls color + optional icon.
   * Usage:
   *   <Callout variant="success">Document is valid.</Callout>
   *   <Callout variant="danger" icon>{error}</Callout>
   */
  export let variant = 'default' // 'default' | 'success' | 'danger' | 'info'
  export let icon = false // show default icon for the variant
  export let title = ''

  const iconMap = {
    success: 'validate',
    danger: 'shield',
    info: 'sparkle',
    default: 'sparkle'
  }
</script>

<div class="callout callout-{variant}" role={variant === 'danger' ? 'alert' : 'status'}>
  {#if icon || title}
    <div class="callout-head">
      {#if icon}<Icon name={iconMap[variant]} size={14} />{/if}
      {#if title}<strong>{title}</strong>{/if}
    </div>
  {/if}
  <div class="callout-body"><slot /></div>
</div>
