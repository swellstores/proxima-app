interface MarketSite {
  url?: string;
  market_id?: string;
}

interface StoreAddresses {
  url?: string | null;
  /** Every address the store is open at, when its markets have their own */
  market_sites?: MarketSite[];
}

function getOrigin(url?: string | null): string | undefined {
  return url && URL.canParse(url) ? new URL(url).origin : undefined;
}

/**
 * The address search engines know the storefront by, the one its pages and
 * robots.txt name: the store's own or, on a market's own domain, that domain.
 * The host of the request may differ from it, and comes without its www.
 */
export function getSiteOrigin(
  request: Request,
  store?: StoreAddresses | null,
): string {
  const { headers, url } = request;
  const marketId = headers.get('swell-market-id');

  const known = marketId
    ? store?.market_sites?.find((site) => site.market_id === marketId)?.url
    : store?.url;

  const origin = getOrigin(known);
  if (origin) {
    return origin;
  }

  const { host, protocol } = new URL(url);
  const requestHost =
    headers.get('swell-storefront-host') ||
    headers.get('x-forwarded-host') ||
    headers.get('host') ||
    host;
  const requestProtocol =
    headers.get('x-forwarded-proto')?.trim().toLowerCase() ||
    protocol.replace(':', '');

  return `${requestProtocol === 'https' ? 'https' : 'http'}://${requestHost}`;
}
