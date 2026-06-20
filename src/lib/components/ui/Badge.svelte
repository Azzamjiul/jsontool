<script>
  /**
   * Small status badge.
   * Usage: <Badge variant="success">Valid</Badge>
   */
  export let variant = 'default' // 'default' | 'success' | 'danger' | 'warning' | 'info' | 'accent'
</script>

<span class="badge badge-{variant}"><slot /></span>
