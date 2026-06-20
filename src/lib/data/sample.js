export const sampleDocument = {
  array: [1, 2, 3],
  boolean: true,
  color: 'gold',
  meta: {
    createdAt: '2026-06-06T00:00:00.000Z',
    tags: ['json', 'editor', 'tooling']
  },
  nested: {
    object: {
      a: 'b',
      c: 'd'
    }
  },
  null: null,
  number: 123,
  string: 'Hello JSON suite'
}

export const sampleSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  required: ['string', 'number'],
  properties: {
    string: { type: 'string', minLength: 3 },
    number: { type: 'number' },
    boolean: { type: 'boolean' },
    array: {
      type: 'array',
      items: { type: 'number' }
    },
    color: { type: 'string' }
  }
}
