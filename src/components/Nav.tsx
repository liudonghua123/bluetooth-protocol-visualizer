import React, { useEffect, useState } from 'react';
import { useApp } from '../i18n';
import type { UIKey } from '../i18n/locales';
import type { NavPosition } from '../i18n';
import {
  BluetoothGlyph,
  IconAuto,
  IconClose,
  IconGlobe,
  IconMenu,
  IconMoon,
  IconSun,
  SECTION_ICONS,
} from './Icons';

const SECTIONS: { id: string; label: UIKey }[] = [
  { id: 'overview', label: 'secOverview' },
  { id: 'stack', label: 'secStack' },
  { id: 'flow', label: 'secFlow' },
  { id: 'spectrum', label: 'secSpectrum' },
  { id: 'packet', label: 'secPacket' },
  { id: 'gatt', label: 'secGatt' },
  { id: 'calc', label: 'secCalc' },
  { id: 'compare', label: 'secCompare' },
  { id: 'glossary', label: 'secGlossary' },
];

export const Nav: React.FC = () => {
  const {
    t,
    lang,
    setLang,
    theme,
    setTheme,
    navPosition,
    setNavPosition,
  } = useApp();
  const [active, setActive] = useState('overview');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-nav', navPosition);
  }, [navPosition]);

  useEffect(() => {
    const onScroll = () => {
      const offset = window.innerHeight * 0.28;
      let current = SECTIONS[0].id;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (id: string) => {
    setDrawerOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const controls = (
    <>
      <div className="control-row">
        <span className="control-label">{t('navPosition')}</span>
        <div className="seg" role="group" aria-label={t('navPosition')}>
          {(['left', 'top', 'bottom'] as NavPosition[]).map((pos) => (
            <button
              key={pos}
              type="button"
              className={navPosition === pos ? 'on' : ''}
              onClick={() => setNavPosition(pos)}
            >
              {t(pos === 'left' ? 'navLeft' : pos === 'top' ? 'navTop' : 'navBottom')}
            </button>
          ))}
        </div>
      </div>
      <div className="control-row">
        <span className="control-label">{t('themeLabel')}</span>
        <div className="seg" role="group" aria-label={t('themeLabel')}>
          <button type="button" className={theme === 'system' ? 'on' : ''} onClick={() => setTheme('system')} title={t('themeSystem')}>
            <IconAuto />
          </button>
          <button type="button" className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')} title={t('themeLight')}>
            <IconSun />
          </button>
          <button type="button" className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')} title={t('themeDark')}>
            <IconMoon />
          </button>
        </div>
        <div className="seg" role="group" aria-label="Language">
          <button type="button" className={lang === 'zh' ? 'on' : ''} onClick={() => setLang('zh')} title="中文">
            <IconGlobe /> 中
          </button>
          <button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} title="English">
            <IconGlobe /> EN
          </button>
        </div>
      </div>
    </>
  );

  const links = (
    <nav className="nav-links" aria-label={t('navTitle')}>
      {SECTIONS.map(({ id, label }, i) => {
        const Icon = SECTION_ICONS[i];
        return (
          <button
            key={id}
            type="button"
            className={`nav-link ${active === id ? 'active' : ''}`}
            onClick={() => go(id)}
          >
            <Icon />
            <span>{t(label)}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      <aside className="sidebar">
        <button type="button" className="brand" onClick={() => go('overview')} style={{ border: 0, background: 'transparent', textAlign: 'left', padding: 0 }}>
          <span className="brand-mark"><BluetoothGlyph size={23} /></span>
          <span>
            <span className="brand-name" style={{ display: 'block' }}>{t('brand')}</span>
            <span className="brand-sub" style={{ display: 'block' }}>{t('brandSub')}</span>
          </span>
        </button>
        <span className="nav-group-label">{t('navTitle')}</span>
        {links}
        <div className="nav-controls">{controls}</div>
      </aside>

      <div className="mobile-bar">
        <button type="button" className="brand" onClick={() => go('overview')} style={{ border: 0, background: 'transparent', textAlign: 'left', padding: 0 }}>
          <span className="brand-mark"><BluetoothGlyph size={20} /></span>
          <span className="brand-name" style={{ display: 'block' }}>{t('brand')}</span>
        </button>
        <button
          type="button"
          className="btn icon"
          aria-label={drawerOpen ? t('close') : t('menu')}
          onClick={() => setDrawerOpen((v) => !v)}
        >
          {drawerOpen ? <IconClose /> : <IconMenu />}
        </button>
      </div>
      {drawerOpen && (
        <div className="drawer">
          {links}
          <div className="mobile-controls">{controls}</div>
        </div>
      )}
    </>
  );
};
