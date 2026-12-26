import React from 'react';
import { AppProvider, useApp } from './i18n';
import { Background } from './components/Background';
import { Nav } from './components/Nav';
import { Hero, Overview } from './components/Hero';
import { ProtocolStack } from './components/ProtocolStack';
import { FlowPlayer } from './components/FlowPlayer';
import { Spectrum } from './components/Spectrum';
import { PacketInspector } from './components/PacketInspector';
import { GattLab } from './components/GattLab';
import { ConnectionCalc } from './components/ConnectionCalc';
import { Compare } from './components/Compare';
import { Glossary } from './components/Glossary';
import { IconExternal } from './components/Icons';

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

const Content: React.FC = () => (
  <div className="app-shell">
    <Nav />
    <main className="main">
      <Hero />
      <Overview />
      <ProtocolStack />
      <FlowPlayer />
      <Spectrum />
      <PacketInspector />
      <GattLab />
      <ConnectionCalc />
      <Compare />
      <Glossary />
      <Footer />
    </main>
  </div>
);

export const App: React.FC = () => (
  <AppProvider>
    <Background />
    <Content />
  </AppProvider>
);

export default App;
