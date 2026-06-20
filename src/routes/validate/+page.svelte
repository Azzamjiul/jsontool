<script>
  import Ajv from 'ajv'
  import { createAjvValidator } from 'svelte-jsoneditor'
  import ToolFrame from '$lib/components/ToolFrame.svelte'
  import JsonEditorHost from '$lib/components/JsonEditorHost.svelte'
  import Button from '$lib/components/ui/Button.svelte'
  import Callout from '$lib/components/ui/Callout.svelte'
  import Badge from '$lib/components/ui/Badge.svelte'
  import { workspace } from '$lib/stores/workspace'
  import { sampleSchema } from '$lib/data/sample'
  import { deepClone, safeParseJson } from '$lib/utils/json'

  let content = deepClone($workspace.document.content)
  let schemaContent = { text: $workspace.schemaText || JSON.stringify(sampleSchema, null, 2) }
  let validationReport = ''
  let status = 'idle'
  let validator = undefined

  function textOf(c) {
    return 'text' in c ? c.text : 'json' in c ? JSON.stringify(c.json, null, 2) : ''
  }

  function rebuildValidator() {
    const parsed = safeParseJson(textOf(schemaContent))
    if (!parsed.ok) {
      validator = undefined
      status = 'idle'
      validationReport = `Schema error: ${parsed.error}`
      return
    }
    try {
      validator = createAjvValidator({ schema: parsed.value })
      status = 'idle'
      validationReport = 'Schema compiled. Ready to validate.'
    } catch (error) {
      validator = undefined
      status = 'invalid'
      validationReport = error instanceof Error ? error.message : 'Unable to compile schema'
    }
  }

  rebuildValidator()

  function runValidation() {
    const schema = safeParseJson(textOf(schemaContent))
    const doc = 'json' in content ? { ok: true, value: content.json } : safeParseJson(content.text || '')

    if (!schema.ok) {
      status = 'invalid'
      validationReport = `Schema error: ${schema.error}`
      return
    }
    if (!doc.ok) {
      status = 'invalid'
      validationReport = `Document error: ${doc.error}`
      return
    }

    const ajv = new Ajv({ allErrors: true, strict: false })
    const validate = ajv.compile(schema.value)
    const valid = validate(doc.value)

    if (valid) {
      status = 'valid'
      validationReport = 'Document is valid against the schema.'
      workspace.setDocumentContent({ json: doc.value })
    } else {
      status = 'invalid'
      validationReport = (validate.errors || [])
        .map((e) => `${e.instancePath || '/'}: ${e.message || 'validation error'}`)
        .join('\n')
    }
  }

  function useSampleSchema() {
    schemaContent = { text: JSON.stringify(sampleSchema, null, 2) }
    rebuildValidator()
  }

  $: workspace.setSchemaText(textOf(schemaContent))
  $: rebuildValidator()
</script>

<svelte:head>
  <title>Validate | JSON Suite</title>
</svelte:head>

<ToolFrame
  guide="validate"
  eyebrow="Schema validation"
  title="Validate JSON"
  description="Compile a JSON Schema with Ajv and surface validation errors."
>
  <div class="toolbar">
    <Button variant="primary" size="sm" icon="validate" on:click={runValidation}>Validate now</Button>
    <Button variant="ghost" size="sm" on:click={useSampleSchema}>Load sample schema</Button>
  </div>

  <div class="grid-split grid-split--fill">
    <div class="field">
      <span class="section-label">JSON Schema</span>
      <JsonEditorHost
        bind:content={schemaContent}
        mode="text"
        fill={true}
        navigationBar={false}
      />
    </div>

    <div class="field">
      <span class="section-label">Document</span>
      <JsonEditorHost bind:content {validator} fill={true} navigationBar={false} />
    </div>
  </div>

  <Callout variant={status === 'valid' ? 'success' : status === 'invalid' ? 'danger' : 'default'}>
    <div class="cluster" style="gap: var(--space-2); align-items: center">
      {#if status === 'valid'}
        <Badge variant="success">Valid</Badge>
      {:else if status === 'invalid'}
        <Badge variant="danger">Invalid</Badge>
      {/if}
    </div>
    <div style="margin-top: 6px; white-space: pre-wrap">{validationReport || 'Validation status will appear here.'}</div>
  </Callout>
</ToolFrame>
