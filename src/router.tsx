import { useEffect, useState } from 'react';
import type { UIKey } from './i18n/locales';
import { SECTION_ICONS } from './components/Icons';

export type PageId =
  | 'home'
  | 'stack'
  | 'flow'
  | 'animations'
  | 'spectrum'
  | 'packet'
  | 'gatt'
  | 'calc'
  | 'compare'
  | 'glossary';

export interface PageMeta {
  id: PageId;
  label: UIKey;
  desc: UIKey;
  kicker: UIKey;
}

export const PAGES: PageMeta[] = [
  { id: 'home', label: 'pageHome', desc: 'pageHomeDesc', kicker: 'secOverview' },
  { id: 'stack', label: 'secStack', desc: 'pageStackDesc', kicker: 'secStack' },
  { id: 'flow', label: 'secFlow', desc: 'pageFlowDesc', kicker: 'secFlow' },
  { id: 'animations', label: 'secAnimations', desc: 'pageAnimationsDesc', kicker: 'secAnimations' },
  { id: 'spectrum', label: 'secSpectrum', desc: 'pageSpectrumDesc', kicker: 'secSpectrum' },
  { id: 'packet', label: 'secPacket', desc: 'pagePacketDesc', kicker: 'secPacket' },
  { id: 'gatt', label: 'secGatt', desc: 'pageGattDesc', kicker: 'secGatt' },
  { id: 'calc', label: 'secCalc', desc: 'pageCalcDesc', kicker: 'secCalc' },
  { id: 'compare', label: 'secCompare', desc: 'pageCompareDesc', kicker: 'secCompare' },
  { id: 'glossary', label: 'secGlossary', desc: 'pageGlossaryDesc', kicker: 'secGlossary' },
];

export const PAGE_IDS = PAGES.map((p) => p.id);

export function pageIcon(id: PageId) {
  return SECTION_ICONS[PAGE_IDS.indexOf(id)];
}

export interface Route {
  page: PageId;
  term: string | null;
}

function isPageId(value: string): value is PageId {
  return (PAGE_IDS as string[]).includes(value);
}

export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (!clean) return { page: 'home', term: null };
  // Backwards compatibility with the v1 anchor links (#flow, #glossary …).
  if (!clean.includes('/')) {
    if (isPageId(clean)) return { page: clean, term: null };
    return { page: 'home', term: null };
  }
  const [page, term] = clean.split('/');
  if (!isPageId(page)) return { page: 'home', term: null };
  return { page, term: term ? decodeURIComponent(term) : null };
}

export function toHash(page: PageId, term?: string | null): string {
  return `#/${page}${page === 'glossary' && term ? `/${encodeURIComponent(term)}` : ''}`;
}

export function navigate(page: PageId, term?: string | null): void {
  const next = toHash(page, term);
  if (window.location.hash === next) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = next;
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
