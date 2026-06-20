<script>
  import Icon from './Icon.svelte'

  export let icon = 'inbox'
  export let title = 'Nothing here yet'
  export let hint = ''
</script>

<div class="empty-pane">
  <Icon name={icon} size={28} />
  <strong>{title}</strong>
  {#if hint}
    <span>{hint}</span>
  {/if}
</div>
