<script>
  import Icon from '$lib/components/Icon.svelte'
  import Button from '$lib/components/ui/Button.svelte'
  import ToolCard from '$lib/components/ui/ToolCard.svelte'
  import { tools } from '$lib/data/tools'

  // The home page is itself a tool entry — exclude it from the tool grid so we
  // don't show a "Workspace → Workspace" card.
  const featured = tools.filter((t) => t.href !== '/')

  const features = [
    {
      icon: 'lock',
      title: '100% local & private',
      body: 'Everything runs in your browser. Your data never leaves the device.'
    },
    {
      icon: 'shield',
      title: 'Schema-aware',
      body: 'Validate against JSON Schema, repair broken syntax, query with JSONPath.'
    },
    {
      icon: 'layers',
      title: 'Persistent workspace',
      body: 'Buffers persist across tools and reloads — edit in one, use in another.'
    }
  ]
</script>

<svelte:head>
  <title>JSON Suite — one toolkit for all your JSON</title>
</svelte:head>

<div class="page">
  <!-- Hero -->
  <section class="hero">
    <div>
      <p class="eyebrow">Browser-first JSON toolkit</p>
      <h1 class="hero-title">One suite for every&nbsp;JSON task</h1>
      <p class="hero-sub">
        Edit, format, validate, repair, compare, query and convert JSON — eight focused
        tools sharing a single persistent workspace. No backend, no uploads, no tracking.
      </p>

      <div class="hero-actions">
        <Button variant="primary" href="/editor/" icon="arrowRight">Open editor</Button>
        <Button variant="ghost" href="#tools" icon="arrowDown">Browse tools</Button>
      </div>
    </div>

    <div class="hero-visual" aria-hidden="true">
      <div class="hero-preview">
        <div class="hero-preview-head">
          <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent-strong text-xs font-medium">
            <Icon name="sparkle" size={12} />
            format
          </span>
          <span class="hero-preview-meta">one click</span>
        </div>

        <div class="hero-io">
          <div class="hero-io-col">
            <span class="hero-io-label">input</span>
            <pre class="hero-code hero-code--in">{`{"name":"JSON","ok":false,"n":[1,2,3]}`}</pre>
          </div>
          <span class="hero-arrow"><Icon name="arrowRight" size={16} /></span>
          <div class="hero-io-col">
            <span class="hero-io-label">output</span>
            <pre class="hero-code hero-code--out">{`{
  "name": "JSON",
  "ok": true,
  "n": [1, 2, 3]
}`}</pre>
          </div>
        </div>

        <div class="hero-badges">
          <span class="hero-badge hero-badge--ok">valid</span>
          <span class="hero-badge">2 spaces</span>
          <span class="hero-badge">local</span>
        </div>
      </div>
    </div>
  </section>

  <!-- Tools grid -->
  <section id="tools" class="stack-lg mt-12" style="scroll-margin-top: 80px">
    <div class="cluster-between">
      <div>
        <p class="eyebrow">The toolkit</p>
        <h2 class="text-2xl mt-1">Pick a tool</h2>
      </div>
      <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-2 border border-subtle text-secondary text-xs font-medium">{featured.length} tools</span>
    </div>

    <div class="tool-grid">
      {#each featured as tool (tool.href)}
        <ToolCard
          href={tool.href}
          icon={tool.icon}
          title={tool.label}
          desc={tool.description}
        />
      {/each}
    </div>
  </section>

  <!-- Feature strip -->
  <section class="feature-grid">
    {#each features as f}
      <div class="feature">
        <span class="feature-icon">
          <Icon name={f.icon} />
        </span>
        <div class="feature-body">
          <h3>{f.title}</h3>
          <p>{f.body}</p>
        </div>
      </div>
    {/each}
  </section>

  <!-- Final CTA -->
  <section class="cta-panel">
    <h2>Ready to work with JSON?</h2>
    <p>Jump straight into the editor, or open any of the focused tools from the sidebar. Everything runs locally in your browser.</p>
    <Button variant="primary" href="/editor/" icon="arrowRight">Launch the editor</Button>
  </section>

  <footer class="site-footer">
    <span class="site-footer-mark">
      <span class="topbar-brand-mark">JS</span>
      JSON Suite
    </span>
    <span>Static · Local · Private · No tracking</span>
    <nav class="site-footer-links">
      <a href="/editor/">Editor</a>
      <a href="/compare/">Compare</a>
      <a href="#tools">Tools</a>
    </nav>
  </footer>
</div>
