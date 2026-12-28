import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../i18n';
import type { UIKey } from '../i18n/locales';
import { TERMS, TERM_MAP } from '../data/terms';
import { DEEP_IDS, getDeep } from '../data/termDeep';
import { TERM_REFS, type RefKind } from '../data/termRefs';
import type { Term, TermCategory } from '../data/types';
import { IconArrow, IconSearch } from './Icons';
import { SectionHead } from './shared';

const CATEGORIES: { id: TermCategory | 'all'; label: UIKey }[] = [
  { id: 'all', label: 'glossaryAll' },
  { id: 'radio', label: 'catRadio' },
  { id: 'link', label: 'catLink' },
  { id: 'host', label: 'catHost' },
  { id: 'security', label: 'catSecurity' },
  { id: 'gatt', label: 'catGatt' },
  { id: 'classic', label: 'catClassic' },
  { id: 'measurement', label: 'catMeasurement' },
];

const CAT_LABEL: Record<TermCategory, UIKey> = {
  radio: 'catRadio', link: 'catLink', host: 'catHost', security: 'catSecurity',
  gatt: 'catGatt', classic: 'catClassic', measurement: 'catMeasurement',
};

const REF_LABEL: Record<RefKind, UIKey> = {
  flow: 'glossaryInFlow', stack: 'glossaryInStack', packet: 'glossaryInPacket', compare: 'glossaryInCompare',
};

const DeepBlock: React.FC<{ title: UIKey; children: React.ReactNode; className?: string }> = ({ title, children, className }) => {
  const { t } = useApp();
  return (
    <section className={`deep-block ${className ?? ''}`}>
      <h4 className="deep-title">{t(title)}</h4>
      {children}
    </section>
  );
};

const TermDetail: React.FC<{ term: Term }> = ({ term }) => {
  const { t, L, lang, jumpToTerm, goPage, clearTerm } = useApp();
  const deep = getDeep(term);
  const refs = TERM_REFS[term.id] ?? [];
  const isDeep = DEEP_IDS.has(term.id);
  const kinds: RefKind[] = ['flow', 'stack', 'packet', 'compare'];

  useEffect(() => {
    if (window.innerWidth <= 900) {
      document.getElementById('term-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [term.id]);

  return (
    <article className="term-detail-card" id="term-detail" key={term.id}>
      <div className="td-head">
        <div>
          <div className="td-abbr">{term.abbr}</div>
          <h3 className="td-name">{L(term.name)}</h3>
          {lang === 'zh' && <div className="td-en">{term.name.en}</div>}
        </div>
        <div className="td-badges">
          <span className={`badge ${term.tech === 'both' ? '' : term.tech}`}>
            {term.tech === 'both' ? 'BR/EDR + LE' : term.tech === 'classic' ? 'BR/EDR' : 'BLE'}
          </span>
          <span className={`badge ${isDeep ? 'ok' : ''}`}>{isDeep ? t('glossaryDeep') : t('glossaryBasic')}</span>
        </div>
      </div>

      <div className="td-meta">
        <div><span>{t('glossaryCategory')}</span><b>{t(CAT_LABEL[term.category])}</b></div>
        <div><span>{t('glossaryLayer')}</span><b>{L(deep.layer)}</b></div>
        <div><span>{t('glossaryTech')}</span><b>{term.tech === 'both' ? 'BR/EDR + LE' : term.tech === 'classic' ? 'BR/EDR' : 'LE'}</b></div>
        <div className="td-spec"><span>{t('glossarySpec')}</span><b>{deep.spec}</b></div>
      </div>

      <p className="td-lead">{L(term.short)}</p>
      {deep.analogy && <div className="td-analogy"><span>{t('glossaryAnalogy')}</span>{L(deep.analogy)}</div>}

      <DeepBlock title="glossaryWhy"><p className="td-text">{L(deep.why)}</p></DeepBlock>

      <DeepBlock title="glossaryMechanism">
        <ol className="td-steps">
          {deep.mechanism.map((m, i) => <li key={i}><span className="td-step-num">{String(i + 1).padStart(2, '0')}</span><span>{L(m)}</span></li>)}
        </ol>
      </DeepBlock>

      <DeepBlock title="glossaryValues">
        <div className="td-values">
          {deep.values.map((v, i) => (
            <div className="td-value-row" key={i}>
              <code>{v.k}</code><span>{L(v.v)}</span>
            </div>
          ))}
        </div>
      </DeepBlock>

      <DeepBlock title="glossaryDetailText"><p className="td-text">{L(term.detail)}</p></DeepBlock>

      {term.example && (
        <DeepBlock title="glossaryExample"><div className="td-example">{L(term.example)}</div></DeepBlock>
      )}

      <DeepBlock title="glossaryPitfalls" className="warn">
        <ul className="td-pitfalls">
          {deep.pitfalls.map((p, i) => <li key={i}>{L(p)}</li>)}
        </ul>
      </DeepBlock>

      {refs.length > 0 && (
        <DeepBlock title="glossaryAppears">
          <div className="td-refs">
            {kinds.map((kind) => {
              const group = refs.filter((r) => r.kind === kind);
              if (group.length === 0) return null;
              return (
                <div className="td-ref-group" key={kind}>
                  <span className="td-ref-kind">{t(REF_LABEL[kind])}</span>
                  <div className="chip-row">
                    {group.map((r, i) => (
                      <button key={i} type="button" className="term-chip" onClick={() => goPage(r.page)} title={t('pageNext')}>
                        {L(r.label)} <IconArrow size={11} />
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </DeepBlock>
      )}

      {term.related && term.related.length > 0 && (
        <DeepBlock title="glossaryRelated">
          <div className="chip-row">
            {term.related.filter((id) => TERM_MAP[id]).map((id) => (
              <button key={id} type="button" className="term-chip" onClick={() => jumpToTerm(id)}>
                {TERM_MAP[id].abbr} · {L(TERM_MAP[id].name)}
              </button>
            ))}
          </div>
        </DeepBlock>
      )}

      <button type="button" className="btn sm td-back" onClick={clearTerm}>
        {t('glossaryBack')}
      </button>
    </article>
  );
};

export const Glossary: React.FC = () => {
  const { t, L, selectedTerm, jumpToTerm } = useApp();
  const [cat, setCat] = useState<TermCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TERMS.filter((term) => {
      if (cat !== 'all' && term.category !== cat) return false;
      if (!q) return true;
      const hay = [term.abbr, term.id, term.name.zh, term.name.en, term.short.zh, term.short.en, term.detail.zh, term.detail.en]
        .join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [cat, query]);

  const current = selectedTerm ? TERM_MAP[selectedTerm] : null;

  return (
    <section className="section" id="glossary">
      <SectionHead id="glossary" kicker="secGlossary" title="glossaryTitle" desc="glossaryDesc" />
      <div className="glossary-layout">
        <aside className="glossary-side">
          <div className="search-box glossary-search">
            <IconSearch />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('glossarySearch')}
              aria-label={t('glossarySearch')}
            />
          </div>
          <div className="filter-tabs glossary-filters">
            {CATEGORIES.map((c) => (
              <button key={c.id} type="button" className={`tab ${cat === c.id ? 'on' : ''}`} onClick={() => setCat(c.id)}>
                {t(c.label)}
              </button>
            ))}
          </div>
          <div className="glossary-count">
            {filtered.length} {t('glossaryCount')} · {filtered.filter((x) => DEEP_IDS.has(x.id)).length} {t('glossaryDeep')}
          </div>
          <div className="glossary-list">
            {filtered.length === 0 ? (
              <div className="glossary-empty">{t('glossaryEmpty')}</div>
            ) : filtered.map((term) => (
              <button
                key={term.id}
                type="button"
                className={`glossary-item ${selectedTerm === term.id ? 'on' : ''}`}
                onClick={() => jumpToTerm(term.id)}
              >
                <span className="gi-top">
                  <span className="gi-abbr">{term.abbr}</span>
                  {DEEP_IDS.has(term.id) && <span className="gi-deep" title={t('glossaryDeep')} />}
                  <span className={`gi-tech ${term.tech}`}>{term.tech === 'both' ? 'BOTH' : term.tech === 'classic' ? 'BR' : 'LE'}</span>
                </span>
                <span className="gi-name">{L(term.name)}</span>
                <span className="gi-short">{L(term.short)}</span>
              </button>
            ))}
          </div>
        </aside>
        <div className="glossary-detail">
          {current ? <TermDetail term={current} /> : (
            <div className="glossary-placeholder">
              <div className="gp-icon"><IconSearch size={22} /></div>
              <h3>{t('glossaryPick')}</h3>
              <p>{t('glossaryNoSelection')}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
