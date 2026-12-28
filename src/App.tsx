import React from 'react';
import { AppProvider, useApp } from './i18n';
import { Background } from './components/Background';
import { Nav } from './components/Nav';
import { Hero, Overview, PageMap } from './components/Hero';
import { ProtocolStack } from './components/ProtocolStack';
import { FlowPlayer } from './components/FlowPlayer';
import { Animations } from './pages/Animations';
import { Spectrum } from './components/Spectrum';
import { PacketInspector } from './components/PacketInspector';
import { GattLab } from './components/GattLab';
import { ConnectionCalc } from './components/ConnectionCalc';
import { Compare } from './components/Compare';
import { Glossary } from './components/Glossary';
import { IconArrow, IconExternal, IconPrev, IconNext } from './components/Icons';
import { PAGES, type PageId } from './router';

const Footer: React.FC = () => {
  const { t } = useApp();
  return (
    <footer className="footer">
      <span>{t('footerText')}</span>
      <div className="footer-links">
        <a href="https://github.com/liudonghua123/bluetooth-protocol-visualizer" target="_blank" rel="noreferrer">
          {t('footerRepo')} <IconExternal />
        </a>
        <a href="https://www.bluetooth.com/specifications/specs/core-specification-6-0/" target="_blank" rel="noreferrer">
          {t('footerSpec')} <IconExternal />
        </a>
      </div>
    </footer>
  );
};

const PAGE_VIEWS: Record<PageId, React.FC> = {
  home: () => (
    <>
      <Hero />
      <Overview />
      <PageMap />
    </>
  ),
  stack: ProtocolStack,
  flow: FlowPlayer,
  animations: Animations,
  spectrum: Spectrum,
  packet: PacketInspector,
  gatt: GattLab,
  calc: ConnectionCalc,
  compare: Compare,
  glossary: Glossary,
};

const PageTopbar: React.FC = () => {
  const { t, page, goPage } = useApp();
  const index = PAGES.findIndex((p) => p.id === page);
  return (
    <div className="page-topbar">
      <button type="button" className="page-crumb" onClick={() => goPage('home')}>
        {t('brand')}
      </button>
      <IconArrow size={12} />
      <span className="page-crumb-current">{t(PAGES[index].label)}</span>
      <span className="page-counter">
        {String(index + 1).padStart(2, '0')} / {String(PAGES.length).padStart(2, '0')}
      </span>
    </div>
  );
};

const Pager: React.FC = () => {
  const { t, page, goPage } = useApp();
  const index = PAGES.findIndex((p) => p.id === page);
  const prev = PAGES[index - 1];
  const next = PAGES[index + 1];
  return (
    <nav className="pager" aria-label="Page navigation">
      {prev ? (
        <button type="button" className="pager-btn prev" onClick={() => goPage(prev.id)}>
          <IconPrev />
          <span>
            <span className="pager-dir">{t('pagePrev')}</span>
            <span className="pager-name">{t(prev.label)}</span>
          </span>
        </button>
      ) : <span className="pager-spacer" />}
      {next && (
        <button type="button" className="pager-btn next" onClick={() => goPage(next.id)}>
          <span>
            <span className="pager-dir">{t('pageNext')}</span>
            <span className="pager-name">{t(next.label)}</span>
          </span>
          <IconNext />
        </button>
      )}
    </nav>
  );
};

const Content: React.FC = () => {
  const { page } = useApp();
  const View = PAGE_VIEWS[page];
  return (
    <div className="app-shell">
      <Nav />
      <main className="main">
        <PageTopbar />
        <div key={page} className="page-view">
          <View />
        </div>
        <Pager />
        <Footer />
      </main>
    </div>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <Background />
    <Content />
  </AppProvider>
);

export default App;
