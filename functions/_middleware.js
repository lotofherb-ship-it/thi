/**
 * Host-scoped robots header for Cloudflare Pages.
 * - *.pages.dev → noindex, nofollow (preview stays out of the index)
 * - custom domain / production → no X-Robots-Tag (indexable after attach)
 */
export async function onRequest(context) {
  const response = await context.next();
  const host = (context.request.headers.get('host') || '').toLowerCase();

  if (!host.endsWith('.pages.dev')) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
