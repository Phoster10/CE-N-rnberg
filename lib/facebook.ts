/**
 * Facebook refuses to be shown inside another site ("www.facebook.com refused to connect")
 * unless the frame points at its video plugin. Admins often paste the plain video link,
 * a share link or the whole <iframe> embed code, so turn any of those into a plugin URL.
 */

const FACEBOOK_HOSTS = /(^|\.)(facebook\.com|fb\.com|fb\.watch)$/i;

function decodeEntities(s: string) {
  return s.replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;/g, "'");
}

/** Pulls the URL out of whatever was pasted: a bare URL or a full <iframe> embed code. */
function extractUrl(input: string): URL | null {
  let raw = input.trim();
  const src = raw.match(/src\s*=\s*["']([^"']+)["']/i);
  if (src) raw = src[1];
  raw = decodeEntities(raw.trim());
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw.replace(/^\/+/, "")}`;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

/** Plain facebook.com link for the video, for people to open it on Facebook. */
function canonicalVideoUrl(url: URL): string {
  if (/fb\.watch$/i.test(url.hostname)) return url.toString();
  const clean = new URL(url.toString());
  clean.protocol = "https:";
  clean.hostname = "www.facebook.com";
  return clean.toString();
}

export type FacebookVideo = {
  /** URL to put in the iframe. */
  embedUrl: string;
  /** URL of the video on Facebook itself. */
  videoUrl: string;
};

/**
 * Returns the embeddable player URL and the plain video link, or null when the input
 * is not a Facebook link (other embeds are passed through unchanged by the caller).
 */
export function facebookVideo(input: string | null | undefined): FacebookVideo | null {
  if (!input) return null;
  const url = extractUrl(input);
  if (!url || !FACEBOOK_HOSTS.test(url.hostname)) return null;

  if (url.pathname.startsWith("/plugins/video.php")) {
    const href = url.searchParams.get("href");
    url.protocol = "https:";
    url.hostname = "www.facebook.com";
    return { embedUrl: url.toString(), videoUrl: href || url.toString() };
  }

  const videoUrl = canonicalVideoUrl(url);
  const embed = new URL("https://www.facebook.com/plugins/video.php");
  embed.searchParams.set("href", videoUrl);
  embed.searchParams.set("show_text", "false");
  embed.searchParams.set("width", "1280");
  return { embedUrl: embed.toString(), videoUrl };
}
