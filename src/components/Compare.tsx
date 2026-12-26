import React from 'react';
import { useApp } from '../i18n';
import { COMPARISON } from '../data/compare';
import { TermLinks } from './shared';
import { SectionHead } from './shared';

export const Compare: React.FC = () => {
  const { t, L } = useApp();
  return (
    <section className="section" id="compare">
      <SectionHead id="compare" kicker="secCompare" title="compareTitle" desc="compareDesc" />
      <div className="table-wrap">
        <table className="compare">
          <thead>
            <tr>
              <th>{t('compareDimension')}</th>
              <th><span className="badge classic">BR / EDR</span> {t('compareClassic')}</th>
              <th><span className="badge le">BLE</span> {t('compareLe')}</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((row, i) => (
              <tr key={i}>
                <td>{L(row.dimension)}</td>
                <td>{L(row.classic)}</td>
                <td>{L(row.le)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="chip-row" style={{ marginTop: 14 }}><TermLinks ids={['inquiry', 'advertising', 'sdp', 'gatt', 'ssp', 'lesc']} /></div>
    </section>
  );
};
