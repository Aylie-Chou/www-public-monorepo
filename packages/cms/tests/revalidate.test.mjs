import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import ts from 'typescript'

// The helper reads its config at import time, so configure it before loading.
process.env.FRONTEND_REVALIDATE_URL = 'https://example.test/api/revalidate'
process.env.FRONTEND_REVALIDATE_SECRET = 'test-secret'

// Compile the helper and its one import to ESM, so the test needs no Keystone
// runtime and no TypeScript loader.
const here = path.dirname(fileURLToPath(import.meta.url))
const transpile = (/** @type {string} */ file) =>
  ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText

const dir = await mkdtemp(path.join(tmpdir(), 'cms-revalidate-'))
await writeFile(
  path.join(dir, 'environment-variables.mjs'),
  transpile(path.join(here, '../environment-variables.ts'))
)
await writeFile(
  path.join(dir, 'revalidate.mjs'),
  transpile(path.join(here, '../lists/utils/revalidate.ts')).replace(
    "'../../environment-variables'",
    "'./environment-variables.mjs'"
  )
)
const { articleRevalidationSlugs, revalidateArticles } = await import(
  pathToFileURL(path.join(dir, 'revalidate.mjs')).href
)

const draft = { slug: 'a-story', state: 'draft' }
const published = { slug: 'a-story', state: 'published' }

test('a draft that stays a draft purges nothing', () => {
  assert.deepEqual(articleRevalidationSlugs(draft, draft), [])
  assert.deepEqual(articleRevalidationSlugs(undefined, draft), [])
})

test('publishing and unpublishing both purge the slug', () => {
  assert.deepEqual(articleRevalidationSlugs(draft, published), ['a-story'])
  assert.deepEqual(articleRevalidationSlugs(published, draft), ['a-story'])
  assert.deepEqual(articleRevalidationSlugs(undefined, published), ['a-story'])
})

test('deleting a published post purges it, deleting a draft does not', () => {
  assert.deepEqual(articleRevalidationSlugs(published, undefined), ['a-story'])
  assert.deepEqual(articleRevalidationSlugs(draft, undefined), [])
})

test('renaming a published post purges both the old and the new URL', () => {
  assert.deepEqual(
    articleRevalidationSlugs(published, {
      slug: 'renamed',
      state: 'published',
    }),
    ['a-story', 'renamed']
  )
})

test('states other than published are not treated as visible', () => {
  for (const state of ['scheduled', 'archived', 'invisible']) {
    const item = { slug: 'a-story', state }
    assert.deepEqual(articleRevalidationSlugs(item, item), [], state)
  }
})

test('a missing or blank slug is skipped rather than purged', () => {
  assert.deepEqual(
    articleRevalidationSlugs({ state: 'published' }, { state: 'published' }),
    []
  )
  assert.deepEqual(
    articleRevalidationSlugs(
      { slug: '', state: 'published' },
      { slug: '', state: 'published' }
    ),
    []
  )
})

test('nothing is sent when there is nothing to purge', async () => {
  const realFetch = globalThis.fetch
  let called = false
  globalThis.fetch = () => {
    called = true
    return Promise.resolve(new Response('{}'))
  }
  try {
    await revalidateArticles([])
    assert.equal(called, false)
  } finally {
    globalThis.fetch = realFetch
  }
})

test('the slugs are posted with the shared secret', async () => {
  const realFetch = globalThis.fetch
  /** @type {any[]} */
  const calls = []
  globalThis.fetch = (...args) => {
    calls.push(args)
    return Promise.resolve(new Response('{}', { status: 200 }))
  }
  try {
    await revalidateArticles(['a-story', 'renamed'])
  } finally {
    globalThis.fetch = realFetch
  }
  assert.equal(calls.length, 1)
  const [url, init] = calls[0]
  assert.equal(url, 'https://example.test/api/revalidate')
  assert.equal(init.method, 'POST')
  assert.equal(init.headers['x-revalidate-secret'], 'test-secret')
  assert.deepEqual(JSON.parse(init.body), { slugs: ['a-story', 'renamed'] })
})

test('a frontend that errors or refuses does not throw into the mutation', async () => {
  const realFetch = globalThis.fetch
  try {
    globalThis.fetch = () => Promise.reject(new Error('connection refused'))
    await assert.doesNotReject(() => revalidateArticles(['a-story']))

    globalThis.fetch = () =>
      Promise.resolve(new Response('nope', { status: 401 }))
    await assert.doesNotReject(() => revalidateArticles(['a-story']))
  } finally {
    globalThis.fetch = realFetch
  }
})

await writeFile(
  path.join(dir, 'revalidate-followups.mjs'),
  transpile(path.join(here, '../lists/utils/revalidate-followups.ts')).replace(
    "'./revalidate'",
    "'./revalidate.mjs'"
  )
)
const { followupRevalidationHooks: hooks } = await import(
  pathToFileURL(path.join(dir, 'revalidate-followups.mjs')).href
)

test('followup mutations purge old and new relationships only after saving', async () => {
  const realFetch = globalThis.fetch
  /** @type {string[][]} */
  const requests = []
  globalThis.fetch = async (_url, init) => {
    requests.push(JSON.parse(String(init?.body)).slugs)
    return new Response('{}')
  }
  /** @type {{ slug: string }[]} */
  let posts = []
  const context = {
    sudo: () => ({
      query: {
        Post: {
          findMany: async (/** @type {any} */ args) => {
            assert.deepEqual(args.where.state, { equals: 'published' })
            assert.equal(args.query, 'slug')
            return posts
          },
        },
      },
    }),
  }
  try {
    // Create: the relationships exist only after the write.
    posts = [{ slug: 'new' }]
    await hooks.beforeOperation({ context })
    assert.deepEqual([...requests], [])
    await hooks.afterOperation({ context, item: { id: '1' } })
    assert.deepEqual(requests.pop(), ['new'])

    // Reassign: invalidate removed relationships as well as new ones.
    const old = { id: '1' }
    posts = [{ slug: 'old' }, { slug: 'shared' }]
    await hooks.beforeOperation({ context, item: old })
    assert.deepEqual([...requests], [])
    posts = [{ slug: 'shared' }, { slug: 'new' }]
    await hooks.afterOperation({
      context,
      originalItem: old,
      item: { id: '1' },
    })
    assert.deepEqual(requests.pop(), ['old', 'shared', 'new'])

    // Delete: the database cannot return the former relationships anymore.
    posts = [{ slug: 'deleted' }]
    await hooks.beforeOperation({ context, item: old })
    posts = []
    await hooks.afterOperation({ context, originalItem: old })
    assert.deepEqual(requests.pop(), ['deleted'])

    // Concurrent operations on the same ID retain independent snapshots.
    const other = { id: '1' }
    posts = [{ slug: 'first' }]
    await hooks.beforeOperation({ context, item: old })
    posts = [{ slug: 'second' }]
    await hooks.beforeOperation({ context, item: other })
    await hooks.afterOperation({ context, originalItem: old })
    await hooks.afterOperation({ context, originalItem: other })
    assert.deepEqual(requests.splice(0), [['first'], ['second']])

    // More than 100 relationships must not be rejected by the endpoint.
    posts = Array.from({ length: 101 }, (_, i) => ({ slug: `story-${i}` }))
    await hooks.afterOperation({ context, item: { id: '2' } })
    assert.deepEqual(
      requests.map((batch) => batch.length),
      [100, 1]
    )
  } finally {
    globalThis.fetch = realFetch
  }
})

test('followup lookup failures do not fail saves or lose captured slugs', async () => {
  const realFetch = globalThis.fetch
  /** @type {string[][]} */
  const requests = []
  globalThis.fetch = async (_url, init) => {
    requests.push(JSON.parse(String(init?.body)).slugs)
    return new Response('{}')
  }
  let fail = false
  const context = {
    sudo: () => ({
      query: {
        Post: {
          findMany: async () => {
            if (fail) throw new Error('lookup unavailable')
            return [{ slug: 'captured' }]
          },
        },
      },
    }),
  }
  const item = { id: '1' }
  try {
    await hooks.beforeOperation({ context, item })
    fail = true
    await assert.doesNotReject(() =>
      hooks.afterOperation({ context, originalItem: item, item })
    )
    assert.deepEqual(requests, [['captured']])
    await assert.doesNotReject(() => hooks.beforeOperation({ context, item }))
  } finally {
    globalThis.fetch = realFetch
  }
})
