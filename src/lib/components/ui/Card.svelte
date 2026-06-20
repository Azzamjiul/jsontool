<script>
  /**
   * Surface card. Optional header via the named "header" slot.
   * Usage:
   *   <Card>
   *     <div slot="header">Title</div>
   *     body
   *   </Card>
   */
  export let flush = false
</script>

<section class="card">
  {#if $$slots.header}
    <header class="card-header">
      <slot name="header" />
    </header>
  {/if}
  <div class="card-body" class:card-body--flush={flush}>
    <slot />
  </div>
</section>
