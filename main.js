export default {
  async fetch(request) {
    const url = new URL(request.url);
    const inputUrl = url.searchParams.get('url');

    // 1. Validate Input
    if (!inputUrl || !inputUrl.includes('instagram.com')) {
      return new Response(
        JSON.stringify({
          status: 'error',
          message: 'Please provide a valid Instagram URL',
          developed_by: 'Ramzan Ahsan'
        }, null, 2),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const encodedUrl = encodeURIComponent(inputUrl);
    const targetUrl = `https://snapdownloader.com/tools/instagram-reels-downloader/download?url=${encodedUrl}`;

    try {
      // 2. Fetch from source with browser-like headers
      const response = await fetch(targetUrl, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Referer': 'https://snapdownloader.com/',
          'Origin': 'https://snapdownloader.com'
        },
        redirect: 'follow'
      });

      if (!response.ok) {
        throw new Error(`Source responded with ${response.status}`);
      }

      const html = await response.text();

      // 3. Extract Media URLs
      const videoRegex = /<a[^>]+href="([^"]*\.mp4[^"]*)"[^>]*>/i;
      const thumbRegex = /<a[^>]+href="([^"]*\.jpg[^"]*)"[^>]*>/i;

      const videoMatch = html.match(videoRegex);
      const thumbMatch = html.match(thumbRegex);

      const videoUrl = videoMatch ? decodeURIComponent(videoMatch[1].replace(/&amp;/g, '&')) : null;
      const thumbUrl = thumbMatch ? decodeURIComponent(thumbMatch[1].replace(/&amp;/g, '&')) : null;

      // 4. Final Response
      if (videoUrl) {
        return new Response(
          JSON.stringify({
            status: 'success',
            developer: 'Ramzan Ahsan',
            credit: 'Afzaal Ansari',
            data: {
              video: videoUrl,
              thumbnail: thumbUrl
            }
          }, null, 2),
          {
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
              'Cache-Control': 'no-store'
            }
          }
        );
      }

      return new Response(
        JSON.stringify({ status: 'error', message: 'Video link could not be extracted' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );

    } catch (err) {
      return new Response(
        JSON.stringify({ status: 'error', message: err.message }),
        { status: 502, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }
};
