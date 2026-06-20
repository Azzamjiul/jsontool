<script>
  import Icon from './Icon.svelte'

  export let icon = 'inbox'
  export let title = 'Nothing here yet'
  export let hint = ''
</script>

<!-- Keep `empty-pane` class so the .grid-split--fill height-fill rule still targets it. -->
<div class="empty-pane grid content-start justify-items-start gap-2 p-6 border border-dashed border-default rounded-md text-tertiary min-h-[220px]" style="background: rgba(4, 8, 12, 0.35);">
  <Icon name={icon} size={28} />
  <strong class="text-secondary text-sm">{title}</strong>
  {#if hint}
    <span class="max-w-[38ch] text-sm leading-relaxed">{hint}</span>
  {/if}
</div>
