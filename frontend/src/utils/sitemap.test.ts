import { GET } from '@/pages/sitemap.xml';

type Context = Parameters<typeof GET>[0];

const DATE = '2026-12-01T00:00:00.000Z';

const RECORDS: Record<string, object[]> = {
  '/api/categories': [{ slug: 'tents' }],
  '/api/products': [{ slug: 'big-tent' }],
  '/api/content/pages': [{ slug: 'about', date_updated: DATE }],
  '/api/content/blog-categories': [{ slug: 'news', date_updated: DATE }],
  '/api/content/blogs': [
    { slug: 'hello', category_id: 'cat1', date_updated: DATE },
  ],
};

/** Answers as the storefront API does, with these store settings. */
function respond(url: URL, store: object | null): Response {
  if (url.pathname === '/api/settings') {
    return store
      ? Response.json({ store })
      : Response.json({ error: 'unavailable' }, { status: 500 });
  }

  // A linked record comes only when it's expanded
  const expanded = [...url.searchParams].some(
    ([key, value]) => key.startsWith('expand') && value === 'category',
  );
  const results = (RECORDS[url.pathname] || []).map((record) =>
    expanded ? { ...record, category: { id: 'cat1', slug: 'news' } } : record,
  );
  return Response.json({ results, count: results.length, page_count: 1 });
}

async function getLocations(
  storeId: string,
  store: object | null,
): Promise<string[]> {
  jest
    .spyOn(globalThis, 'fetch')
    .mockImplementation((input) =>
      Promise.resolve(
        respond(
          new URL(input instanceof Request ? input.url : String(input)),
          store,
        ),
      ),
    );

  const url = new URL('http://maple.example/sitemap.xml');
  const request = new Request(url, {
    headers: {
      'swell-admin-url': 'https://test.swell.example',
      // Responses are cached by store
      'swell-store-id': storeId,
      'swell-public-key': 'pk_test',
      'swell-storefront-id': storeId,
      'swell-storefront-host': 'maple.example',
      'x-forwarded-proto': 'https',
    },
  });
  const cookies = { get: () => undefined, set: () => undefined };
  const context = { request, url, cookies, params: {}, locals: {} };

  const response = await GET(context as unknown as Context);
  expect(response.status).toBe(200);

  const xml = await response.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, location]) => location)
    .sort();
}

describe('GET /sitemap.xml', () => {
  const paths = [
    '/',
    '/blogs',
    '/blogs/news',
    '/blogs/news/hello',
    '/categories',
    '/categories/tents',
    '/pages/about',
    '/products',
    '/products/big-tent',
  ];

  it("lists each page once, at the store's address", async () => {
    expect(
      await getLocations('one', { url: 'https://www.maple.example' }),
    ).toEqual(paths.map((path) => `https://www.maple.example${path}`));
  });

  it("uses the request's address when settings can't be read", async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(await getLocations('two', null)).toEqual(
      paths.map((path) => `https://maple.example${path}`),
    );
  });
});
