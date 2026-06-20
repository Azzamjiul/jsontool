<script>
  /**
   * Small status badge (Tailwind utilities).
   * Usage: <Badge variant="success">Valid</Badge>
   */
  export let variant = 'default' // 'default' | 'success' | 'danger' | 'warning' | 'info' | 'accent'

  const variants = {
    default: 'bg-surface-3 text-secondary',
    success: 'bg-success/10 text-success',
    danger: 'bg-danger/10 text-danger',
    warning: 'bg-warning/10 text-warning',
    info: 'bg-info/10 text-info',
    accent: 'bg-accent/10 text-accent-strong border border-accent/30'
  }
</script>

<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm text-xs font-bold uppercase tracking-wide {variants[variant]}"><slot /></span>
