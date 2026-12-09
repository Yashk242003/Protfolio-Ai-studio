import { useEffect } from 'react';

interface MetaOptions {
  title?: string;
  description?: string;
  ogImage?: string;
  faviconUrl?: string;
}

function upsertMeta(selector: string, attrName: 'name' | 'property', attrValue: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function useDocumentMeta({ title, description, ogImage, faviconUrl }: MetaOptions) {
  useEffect(() => {
    if (title) {
      document.title = title;
      upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
      upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    }
    if (description) {
      upsertMeta('meta[name="description"]', 'name', 'description', description);
      upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
      upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    }
    if (ogImage) {
      const absolute = ogImage.startsWith('http')
        ? ogImage
        : `${window.location.origin}${ogImage.startsWith('/') ? ogImage : `/${ogImage}`}`;
      upsertMeta('meta[property="og:image"]', 'property', 'og:image', absolute);
    }
    if (faviconUrl && (faviconUrl.startsWith('/') || faviconUrl.startsWith('https://') || faviconUrl.startsWith('http://'))) {
      let iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.setAttribute('rel', 'icon');
        document.head.appendChild(iconLink);
      }
      iconLink.setAttribute('href', faviconUrl);
    }
    upsertMeta(
      'meta[property="og:url"]',
      'property',
      'og:url',
      `${window.location.origin}${window.location.pathname}`
    );
  }, [title, description, ogImage, faviconUrl]);
}
