import { getSiteOrigin } from './site-origin';

const request = (headers: Record<string, string> = {}) =>
  new Request('http://worker.example/sitemap.xml', { headers });

const LIVE = {
  'swell-storefront-host': 'maple.example',
  'x-forwarded-proto': 'https',
};

describe('getSiteOrigin', () => {
  it("uses the store's address, with its www", () => {
    const store = { url: 'https://www.maple.example' };
    expect(getSiteOrigin(request(LIVE), store)).toBe(store.url);
    expect(getSiteOrigin(request(), store)).toBe(store.url);
  });

  it("uses a market's address on its own domain", () => {
    const headers = {
      ...LIVE,
      'swell-storefront-host': 'maple.example.ca',
      'swell-market-id': 'ca',
    };
    const store = {
      url: 'https://www.maple.example',
      market_sites: [
        { url: 'https://www.maple.example' },
        { url: 'https://www.maple.example.ca', market_id: 'ca' },
      ],
    };
    expect(getSiteOrigin(request(headers), store)).toBe(
      'https://www.maple.example.ca',
    );
    expect(getSiteOrigin(request(headers), { url: store.url })).toBe(
      'https://maple.example.ca',
    );
  });

  it("uses the request's address when the store's isn't known", () => {
    expect(getSiteOrigin(request(LIVE))).toBe('https://maple.example');
    expect(getSiteOrigin(request(LIVE), { url: null })).toBe(
      'https://maple.example',
    );
    expect(getSiteOrigin(request(LIVE), { url: 'maple' })).toBe(
      'https://maple.example',
    );
    expect(getSiteOrigin(request({ 'x-forwarded-host': 'a.example' }))).toBe(
      'http://a.example',
    );
    expect(getSiteOrigin(request())).toBe('http://worker.example');
  });
});
