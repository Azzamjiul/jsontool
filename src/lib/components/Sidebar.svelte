<script>
  import { page } from '$app/stores'
  import Icon from './Icon.svelte'
  import { tools, groupLabels, groupOrder, isToolActive } from '$lib/data/tools'

  export let onNavigate = () => {}

  const grouped = groupOrder.map((group) => ({
    group,
    label: groupLabels[group],
    items: tools.filter((t) => t.group === group)
  }))
</script>

<aside class="sidebar">
  {#each grouped as section}
    <nav class="sidebar-section" aria-label={section.label}>
      <p class="sidebar-label">{section.label}</p>
      {#each section.items as item}
        <a
          class="sidebar-link"
          href={item.href}
          data-active={isToolActive(item.href, $page.url.pathname)}
          on:click={onNavigate}
        >
          <Icon name={item.icon} />
          <span>{item.label}</span>
        </a>
      {/each}
    </nav>
  {/each}

  <div class="sidebar-footer">
    <p>Static · Local · Private</p>
    <p style="margin-top: 4px; opacity: 0.6">v1.0</p>
  </div>
</aside>
