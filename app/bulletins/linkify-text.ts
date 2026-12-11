// Copyright 2026 Poiema Ministries. All Rights Reserved.

export type TextSegment =
  | { type: 'text'; value: string }
  | {
      type: 'link';
      label: string;
      href: string;
      external: boolean;
    };

// Explicit http(s) and www addresses, plus our own domains written without a
// protocol. Other bare domains stay text so we do not guess at them.
const URL_PATTERN =
  /(?:https?:\/\/|www\.)[^\s<>"']+|poiemaministries\.(?:org|com)(?:\/[^\s<>"']*)?/gi;

// Both domains serve this site. Links to either one stay in the app.
const INTERNAL_HOSTS = new Set([
  'poiemaministries.org',
  'www.poiemaministries.org',
  'poiemaministries.com',
  'www.poiemaministries.com',
]);

function hasLinkBoundary(text: string, index: number): boolean {
  if (index === 0) return true;
  return !/[A-Za-z0-9@/._-]/.test(text[index - 1]);
}

function isFollowedByMoreHost(text: string, end: number): boolean {
  return /^(?:\.[A-Za-z0-9]|[A-Za-z0-9-])/.test(text.slice(end));
}

function stripTrailingPunctuation(raw: string): {
  url: string;
  trailing: string;
} {
  let url = raw;
  let trailing = '';

  while (url.length > 0) {
    const last = url[url.length - 1];
    const opens = url.split('(').length - 1;
    const closes = url.split(')').length - 1;
    const isSentencePunctuation = '.,;:!?'.includes(last);
    const isUnbalancedParen = last === ')' && closes > opens;

    if (!isSentencePunctuation && !isUnbalancedParen) break;

    trailing = last + trailing;
    url = url.slice(0, -1);
  }

  return { url, trailing };
}

function isAcceptableHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    !host ||
    host.startsWith('.') ||
    host.endsWith('.') ||
    host.includes('..')
  ) {
    return false;
  }
  if (!host.includes('.')) return false;
  return /^[a-z0-9.-]+$/.test(host);
}

function toSafeLink(raw: string): { href: string; external: boolean } | null {
  let candidate = raw;
  if (/^www\./i.test(candidate)) {
    candidate = `https://${candidate}`;
  } else if (/^poiemaministries\.(?:org|com)(?:\/|$)/i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  if (!isAcceptableHost(parsed.hostname)) return null;

  const external = !INTERNAL_HOSTS.has(parsed.hostname.toLowerCase());
  if (!external) {
    return {
      href: `${parsed.pathname}${parsed.search}${parsed.hash}` || '/',
      external: false,
    };
  }

  return { href: parsed.href, external: true };
}

export function linkifyText(text: string): TextSegment[] {
  if (!text) return [];

  const segments: TextSegment[] = [];
  const pattern = new RegExp(URL_PATTERN.source, 'gi');
  let cursor = 0;

  for (const match of text.matchAll(pattern)) {
    const start = match.index;
    if (start === undefined || !hasLinkBoundary(text, start)) continue;

    const raw = match[0];
    if (isFollowedByMoreHost(text, start + raw.length)) continue;

    const { url, trailing } = stripTrailingPunctuation(raw);
    const link = url ? toSafeLink(url) : null;
    if (!link) continue;

    if (start > cursor) {
      segments.push({ type: 'text', value: text.slice(cursor, start) });
    }

    segments.push({
      type: 'link',
      label: url,
      href: link.href,
      external: link.external,
    });

    cursor = start + raw.length - trailing.length;
  }

  if (cursor < text.length) {
    segments.push({ type: 'text', value: text.slice(cursor) });
  }

  return segments;
}
