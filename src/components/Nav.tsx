import React, { useEffect, useState } from 'react';
import { useApp } from '../i18n';
import type { NavPosition } from '../i18n';
import { PAGES, pageIcon, type PageId } from '../router';
import {
  BluetoothGlyph,
  IconAuto,
  IconClose,
  IconGlobe,
  IconMenu,
  IconMoon,
  IconSun,
} from './Icons';

export const Nav: React.FC = () => {
  const {
    t,
    lang,
    setLang,
    theme,
    setTheme,
    navPosition,
    setNavPosition,
    page,
    goPage,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-nav', navPosition);
  }, [navPosition]);

  const go = (id: PageId) => {
    setDrawerOpen(false);
    goPage(id);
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
      {PAGES.map(({ id, label }) => {
        const Icon = pageIcon(id);
        return (
          <button
            key={id}
            type="button"
            className={`nav-link ${page === id ? 'active' : ''}`}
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
        <button type="button" className="brand" onClick={() => go('home')} style={{ border: 0, background: 'transparent', textAlign: 'left', padding: 0 }}>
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
        <button type="button" className="brand" onClick={() => go('home')} style={{ border: 0, background: 'transparent', textAlign: 'left', padding: 0 }}>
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
