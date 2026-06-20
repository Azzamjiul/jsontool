<script>
  import ToolFrame from '$lib/components/ToolFrame.svelte'
  import JsonEditorHost from '$lib/components/JsonEditorHost.svelte'
  import EmptyState from '$lib/components/EmptyState.svelte'
  import Button from '$lib/components/ui/Button.svelte'
  import Callout from '$lib/components/ui/Callout.svelte'
  import { workspace } from '$lib/stores/workspace'
  import { sampleDocument } from '$lib/data/sample'
  import { deepClone, prettyJson, runJsonPath, safeParseJson } from '$lib/utils/json'
  import {
    jsonQueryLanguage,
    jmespathQueryLanguage,
    jsonpathQueryLanguage,
    lodashQueryLanguage,
    javascriptQueryLanguage
  } from 'svelte-jsoneditor'

  let content = deepClone($workspace.document.content)
  let query = $workspace.query.expression
  let queryResult = ''
  let error = ''

  const queryLanguages = [
    jsonQueryLanguage,
    jmespathQueryLanguage,
    jsonpathQueryLanguage,
    lodashQueryLanguage,
    javascriptQueryLanguage
  ]

  function runQuery() {
    const parsed =
      'json' in content ? { ok: true, value: content.json } : safeParseJson(content.text || '')
    if (!parsed.ok) {
      error = parsed.error
      queryResult = ''
      return
    }
    try {
      queryResult = prettyJson(runJsonPath(parsed.value, query))
      error = ''
    } catch (reason) {
      queryResult = ''
      error = reason instanceof Error ? reason.message : 'Unable to run query'
    }
  }

  function loadSample() {
    content = { json: deepClone(sampleDocument) }
    query = '$.nested.object'
  }

  $: workspace.setQueryExpression(query)
</script>

<svelte:head>
  <title>Query | JSON Suite</title>
</svelte:head>

<ToolFrame
  guide="query"
  eyebrow="Query & transform"
  title="Query JSON"
  description="Use JSONPath-Plus for lightweight browser queries. The editor modal also exposes JSONQuery, JMESPath, Lodash and JavaScript transforms."
>
  <div class="toolbar">
    <Button variant="primary" size="sm" icon="play" on:click={runQuery}>Run query</Button>
    <Button variant="ghost" size="sm" icon="sample" on:click={loadSample}>Load sample</Button>
  </div>

  <div class="grid-split grid-split--fill">
    <div class="field">
      <span class="section-label">Source document</span>
      <JsonEditorHost bind:content {queryLanguages} fill={true} navigationBar={false} />
    </div>

    <div class="field">
      <span class="section-label">Query & result</span>
      <div class="stack-sm full-h">
        <input class="input" bind:value={query} placeholder="$.items[*]" />
        {#if queryResult}
          <pre class="output" style="flex: 1; min-height: 0">{queryResult}</pre>
        {:else}
          <EmptyState icon="query" title="No result yet" hint="Enter a JSONPath expression and run the query." />
        {/if}
      </div>
    </div>
  </div>

  {#if error}
    <Callout variant="danger">{error}</Callout>
  {/if}
</ToolFrame>
