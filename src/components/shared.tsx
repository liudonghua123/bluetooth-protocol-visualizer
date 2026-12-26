import React from 'react';
import { useApp } from '../i18n';
import type { UIKey } from '../i18n/locales';
import { TERM_MAP } from '../data/terms';
import { IconBolt } from './Icons';

export const SectionHead: React.FC<{
  id: string;
  kicker: UIKey;
  title: UIKey;
  desc: UIKey;
}> = ({ id, kicker, title, desc }) => {
  const { t } = useApp();
  return (
    <div className="section-head">
      <div className="kicker"><IconBolt size={12} /> {t(kicker)}</div>
      <h2 className="section-title" id={id + '-title'}>{t(title)}</h2>
      <p className="section-desc">{t(desc)}</p>
    </div>
  );
};

export const TermLinks: React.FC<{ ids: string[] }> = ({ ids }) => {
  const { L, selectedTerm, jumpToTerm, t } = useApp();
  return (
    <>
      {ids.filter((id) => TERM_MAP[id]).map((id) => (
        <button
          key={id}
          type="button"
          className={`term-chip ${selectedTerm === id ? 'active' : ''}`}
          onClick={() => jumpToTerm(id)}
          title={t('termJump')}
        >
          {TERM_MAP[id].abbr} · {L(TERM_MAP[id].name)}
        </button>
      ))}
    </>
  );
};
