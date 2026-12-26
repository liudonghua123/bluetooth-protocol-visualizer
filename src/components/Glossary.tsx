import React, { useMemo, useState } from 'react';
import { useApp } from '../i18n';
import { TERMS, TERM_MAP } from '../data/terms';
import type { TermCategory } from '../data/types';
import { IconSearch } from './Icons';
import { SectionHead } from './shared';

const CATEGORIES: { id: TermCategory | 'all'; label: 'glossaryAll' | 'catRadio' | 'catLink' | 'catHost' | 'catSecurity' | 'catGatt' | 'catClassic' | 'catMeasurement' }[] = [
  { id: 'all', label: 'glossaryAll' },
  { id: 'radio', label: 'catRadio' },
  { id: 'link', label: 'catLink' },
  { id: 'host', label: 'catHost' },
  { id: 'security', label: 'catSecurity' },
  { id: 'gatt', label: 'catGatt' },
  { id: 'classic', label: 'catClassic' },
  { id: 'measurement', label: 'catMeasurement' },
];

export const Glossary: React.FC = () => {
  const { t, L, lang, selectedTerm, jumpToTerm } = useApp();
  const [cat, setCat] = useState<TermCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TERMS.filter((term) => {
      if (cat !== 'all' && term.category !== cat) return false;
      if (!q) return true;
      const hay = [
        term.abbr,
        term.id,
        term.name.zh,
        term.name.en,
        term.short.zh,
        term.short.en,
        term.detail.zh,
        term.detail.en,
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [cat, query]);

  return (
    <section className="section" id="glossary">
      <SectionHead id="glossary" kicker="secGlossary" title="glossaryTitle" desc="glossaryDesc" />
      <div className="glossary-bar">
        <div className="search-box">
          <IconSearch />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('glossarySearch')}
            aria-label={t('glossarySearch')}
          />
        </div>
        <div className="filter-tabs">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`tab ${cat === c.id ? 'on' : ''}`}
              onClick={() => setCat(c.id)}
            >
              {t(c.label)}
            </button>
          ))}
        </div>
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-faint)', marginBottom: 12 }}>
        {filtered.length} {t('glossaryCount')}
      </div>

      {filtered.length === 0 ? (
        <div className="card card-pad">{t('glossaryEmpty')}</div>
      ) : (
        <div className="glossary-grid">
          {filtered.map((term) => (
            <article
              key={term.id}
              id={`term-${term.id}`}
              className={`term-card ${selectedTerm === term.id ? 'highlight' : ''}`}
            >
              <div className="term-head">
                <div>
                  <div className="term-abbr">{term.abbr}</div>
                  <div className="term-name">{L(term.name)}</div>
                </div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <span className={`badge ${term.tech === 'both' ? '' : term.tech}`}>
                    {term.tech === 'both' ? 'BR/EDR + LE' : term.tech === 'classic' ? 'BR/EDR' : 'BLE'}
                  </span>
                </div>
              </div>
              <p className="term-short">{L(term.short)}</p>
              <p className="term-detail">{L(term.detail)}</p>
              {term.example && <div className="term-example">{t('glossaryExample')}: {L(term.example)}</div>}
              {term.related && term.related.length > 0 && (
                <div className="chip-row">
                  {term.related.filter((id) => TERM_MAP[id]).map((id) => (
                    <button key={id} type="button" className="term-chip" onClick={() => jumpToTerm(id)}>
                      {TERM_MAP[id].abbr}
                    </button>
                  ))}
                </div>
              )}
              {lang === 'zh' && (
                <div style={{ fontSize: 10.5, color: 'var(--text-faint)', marginTop: 8 }}>{term.name.en}</div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
