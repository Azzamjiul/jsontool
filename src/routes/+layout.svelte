<script>
  import { onMount } from 'svelte'
  import { page } from '$app/stores'
  import { workspace } from '$lib/stores/workspace'
  import Sidebar from '$lib/components/Sidebar.svelte'
  import CommandPalette from '$lib/components/CommandPalette.svelte'
  import Icon from '$lib/components/Icon.svelte'

  import '../app.css'

  let paletteOpen = false
  let sidebarOpen = false

  onMount(() => {
    workspace.hydrateLargeState()
  })

  $: workspace.setRoute($page.url.pathname)

  // Close the mobile drawer whenever route changes.
  $: if ($page.url.pathname) sidebarOpen = false

  // Desktop collapse state lives in the persisted workspace store so it survives
  // reloads; the mobile drawer (sidebarOpen) stays independent.
  $: sidebarCollapsed = $workspace.ui?.sidebarCollapsed ?? false
</script>

<svelte:head>
  <meta
    name="description"
    content="JSON Suite — a static SvelteKit editor suite for browser-first JSON editing, validation, repair, comparison, querying and conversion."
  />
  <meta property="og:title" content="JSON Suite — editor, validate, repair, compare, convert" />
  <meta
    property="og:description"
    content="A static JSON editor suite built for browser-first validation, repair, comparison and conversion."
  />
</svelte:head>

<div class="app-shell" data-sidebar-collapsed={sidebarCollapsed}>
  <header class="topbar app-topbar">
    <div class="cluster">
      <button
        class="sidebar-toggle"
        aria-label="Toggle navigation"
        on:click={() => (sidebarOpen = !sidebarOpen)}
      >
        <Icon name="menu" size={18} />
      </button>

      <a class="topbar-brand" href="/" aria-label="JSON Suite home">
        <span class="topbar-brand-mark">JS</span>
        <span class="topbar-brand-name">JSON Suite</span>
      </a>
    </div>

    <!-- svelte-ignore a11y-click-events-have-key-events, a11y-no-static-element-interactions -->
    <button class="topbar-search" on:click={() => (paletteOpen = true)}>
      <Icon name="search" size={14} />
      <span>Search tools…</span>
      <span class="kbd">⌘K</span>
    </button>

    <div class="topbar-actions">
      <button
        class="sidebar-collapse-toggle"
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        on:click={() => workspace.setSidebarCollapsed(!sidebarCollapsed)}
      >
        <Icon name="panelLeft" size={18} />
      </button>
    </div>
  </header>

  <!-- Mobile scrim -->
  <!-- svelte-ignore a11y-click-events-have-key-events, a11y-no-static-element-interactions -->
  <div class="sidebar-scrim" data-open={sidebarOpen} on:click={() => (sidebarOpen = false)}></div>

  <div class="app-sidebar" data-open={sidebarOpen}>
    <Sidebar onNavigate={() => (sidebarOpen = false)} />
  </div>

  <main class="app-main">
    <slot />
  </main>
</div>

<CommandPalette bind:open={paletteOpen} />
