const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const { createServer } = require('node:http')
const path = require('node:path')
const { test } = require('node:test')
const { setTimeout: delay } = require('node:timers/promises')

async function stopServer(server) {
  if (server.exitCode !== null || server.signalCode !== null) return
  const exited = once(server, 'exit')
  server.kill('SIGTERM')
  await exited
}

test(
  'cleanup returns when the server already exited during startup',
  { timeout: 5000 },
  async () => {
    const server = spawn(process.execPath, ['-e', 'process.exit(1)'])
    await once(server, 'exit')
    await stopServer(server)
    assert.equal(server.exitCode, 1)
  }
)

test(
  'cleanup stops a running server and tolerates repeated cleanup',
  { timeout: 5000 },
  async () => {
    const server = spawn(process.execPath, [
      '-e',
      'setInterval(() => {}, 1000)',
    ])
    await once(server, 'spawn')
    await stopServer(server)
    assert.equal(server.signalCode, 'SIGTERM')
    await stopServer(server)
  }
)

// Run after `yarn build`. Uses only a local CMS fixture; no real CMS mutations.
test(
  'production routes share cached data and webhooks expire it immediately',
  { timeout: 60000 },
  async () => {
    let published = true
    let articleReads = 0
    let categoryReads = 0
    const article = {
      id: '1',
      slug: 'cache-smoke',
      title: 'Cache smoke article',
      theme: 'photography',
      heroSize: 'full',
      heroType: 'default',
      heroImage: {
        imageFile: { url: 'https://www.twreporter.org/images/smoke.jpg' },
      },
      publishedDate: '2026-01-01T00:00:00Z',
      authors: [],
      tags: [],
      subcategories: [],
      relatedTopics: [],
      relatedPosts: [],
      postFollowups: [
        {
          id: 'published',
          title: 'Published followup',
          publishedDate: '2026-01-02T00:00:00Z',
        },
        { id: 'draft', title: 'Private draft followup', publishedDate: null },
        { id: 'missing-date', title: 'Private undated followup' },
      ],
    }
    const cms = createServer(async (req, res) => {
      let body = ''
      for await (const chunk of req) body += chunk
      const { query, variables } = JSON.parse(body)
      let data
      if (query.includes('authenticateReporterSystemUserWithPassword')) {
        data = {
          authenticateReporterSystemUserWithPassword: {
            sessionToken: 'fixture-token',
          },
        }
      } else if (query.includes('query Article(')) {
        articleReads++
        data = {
          posts:
            published && variables.where.slug.equals === article.slug
              ? [article]
              : [],
        }
      } else if (query.includes('query Category(')) {
        categoryReads++
        data = {
          category: {
            slug: 'test',
            name: 'Smoke category',
            postsCount: 0,
            posts: [],
            subcategories: [],
          },
        }
      } else if (query.includes('query Tag(')) {
        data = {
          tag: { slug: 'test', name: 'Smoke tag', postsCount: 0, posts: [] },
        }
      } else if (query.includes('query Latests(')) {
        data = { latests: [] }
      } else if (query.includes('query TopicsCount(')) {
        data = { topicsCount: 0 }
      } else if (query.includes('query Topics(')) {
        data = { topics: [] }
      } else {
        res
          .writeHead(400)
          .end(
            JSON.stringify({ errors: [{ message: 'Unknown fixture query' }] })
          )
        return
      }
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ data }))
    })
    cms.listen(0, '127.0.0.1')
    await once(cms, 'listening')
    // Reserve an available port before passing it to the production server.
    const reservation = createServer()
    reservation.listen(0, '127.0.0.1')
    await once(reservation, 'listening')
    const port = reservation.address().port
    await new Promise((resolve) => reservation.close(resolve))
    const base = `http://127.0.0.1:${port}`
    const server = spawn(
      process.execPath,
      [
        require.resolve('next/dist/bin/next'),
        'start',
        '-H',
        '127.0.0.1',
        '-p',
        String(port),
      ],
      {
        cwd: path.join(__dirname, '..'),
        env: {
          ...process.env,
          NODE_ENV: 'production',
          API_SERVER_URL: `http://127.0.0.1:${cms.address().port}`,
          API_AUTH_EMAIL: 'fixture@example.test',
          API_AUTH_PASSWORD: 'fixture-password',
          API_SERVER_HOST: '127.0.0.1',
          REVALIDATE_SECRET: 'fixture-secret',
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    )
    let logs = ''
    server.stdout.on('data', (chunk) => {
      logs += chunk
    })
    server.stderr.on('data', (chunk) => {
      logs += chunk
    })
    const get = (route) =>
      fetch(`${base}${route}`, { signal: AbortSignal.timeout(10000) })
    const purge = (secret = 'fixture-secret') =>
      fetch(`${base}/api/revalidate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-revalidate-secret': secret,
        },
        body: JSON.stringify({ slugs: [article.slug] }),
        signal: AbortSignal.timeout(10000),
      })
    try {
      let ready = false
      for (let i = 0; i < 100; i++) {
        if (server.exitCode !== null || server.signalCode !== null) {
          throw new Error(`Next exited: ${logs}`)
        }
        try {
          await get('/')
          ready = true
          break
        } catch {
          await delay(100)
        }
      }
      assert.ok(ready, logs)
      const first = await get(`/api/articles/${article.slug}`)
      assert.equal(first.status, 200)
      assert.equal(first.headers.get('cache-control'), 'private, max-age=7200')
      const firstArticle = await first.json()
      assert.equal(firstArticle.title, article.title)
      assert.deepEqual(
        firstArticle.postFollowups.map(({ id }) => id),
        ['published']
      )
      await (await get(`/api/articles/${article.slug}`)).json()
      assert.equal(articleReads, 1, 'repeated API requests use the cache')
      const html = await (await get(`/a/${article.slug}`)).text()
      assert.ok(
        html.includes(article.title),
        'article renders from cached data'
      )
      assert.ok(html.includes('Published followup'))
      assert.ok(!html.includes('Private draft followup'))
      assert.ok(!html.includes('Private undated followup'))
      assert.ok(html.includes('og:title'), 'article metadata renders')
      assert.ok(html.includes('smoke.jpg'), 'fullscreen hero renders')
      assert.equal(
        articleReads,
        1,
        'layout, metadata and page share the API cache'
      )
      for (const route of [
        '/',
        '/latest',
        '/topics?page=1',
        '/categories/test',
        '/categories/test/sub',
        '/tag/test',
        '/myreading?empty=1',
        '/myreading/history?page=2',
        '/myreading/saved?page=2',
      ]) {
        const response = await get(route)
        const page = await response.text()
        assert.equal(response.status, 200, route)
        assert.ok(!page.includes('Failed to load'), route)
        assert.ok(
          !page.includes('"digest":'),
          `${route}: server rendering error`
        )
      }
      const reads = categoryReads
      await (await get('/categories/test')).text()
      assert.equal(categoryReads, reads, 'listings are cached')
      article.title = 'Updated by followup webhook'
      article.postFollowups[1].publishedDate = '2026-01-03T00:00:00Z'
      assert.equal((await purge('wrong-secret')).status, 401)
      assert.equal(
        (await (await get(`/api/articles/${article.slug}`)).json()).title,
        'Cache smoke article'
      )
      assert.equal((await purge()).status, 200)
      const updated = await (await get(`/api/articles/${article.slug}`)).json()
      assert.equal(updated.title, article.title)
      assert.deepEqual(
        updated.postFollowups.map(({ id }) => id),
        ['published', 'draft']
      )
      const publishedHtml = await (await get(`/a/${article.slug}`)).text()
      assert.ok(
        publishedHtml.includes('Private draft followup'),
        'publishing exposes the followup after invalidation'
      )
      assert.equal(articleReads, 2, 'webhook immediately refreshes data')
      await (await get('/categories/test')).text()
      assert.equal(categoryReads, reads + 1, 'webhook expires listings too')
      article.postFollowups[1].publishedDate = null
      assert.equal((await purge()).status, 200)
      const unpublishedFollowup = await (
        await get(`/api/articles/${article.slug}`)
      ).json()
      assert.deepEqual(
        unpublishedFollowup.postFollowups.map(({ id }) => id),
        ['published']
      )
      const unpublishedHtml = await (await get(`/a/${article.slug}`)).text()
      assert.ok(
        !unpublishedHtml.includes('Private draft followup'),
        'unpublishing removes the followup after invalidation'
      )
      published = false
      assert.equal((await purge()).status, 200)
      const missing = await get(`/api/articles/${article.slug}`)
      assert.equal(missing.status, 404)
      assert.equal(missing.headers.get('cache-control'), 'no-store')
      const missingHtml = await (await get(`/a/${article.slug}`)).text()
      assert.ok(
        !missingHtml.includes('Updated by followup webhook'),
        'unpublished content is not rendered'
      )
    } catch (error) {
      console.error(logs)
      throw error
    } finally {
      try {
        await stopServer(server)
      } finally {
        cms.closeAllConnections()
        await new Promise((resolve) => cms.close(resolve))
      }
    }
  }
)
