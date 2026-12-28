# Bluetooth Protocol Atlas

[中文文档](README.zh-CN.md)

A **10-page**, interactive animated explainer for **Bluetooth Classic (BR/EDR)** and **Bluetooth Low Energy (LE)** — from 2.4 GHz radio channels to GATT attributes, with step-by-step handshake timelines, six animated principle demos, byte-level packet anatomy, and a 71-term bilingual glossary with in-depth structured explanations.

**Live site:** https://liudonghua123.github.io/bluetooth-protocol-visualizer/

## Features

- **Multi-page navigation** — a lightweight hash router (`#/page`, `#/glossary/<term>`) gives every topic its own page with deep links that work on static GitHub Pages; includes a home content map, breadcrumbs, previous/next pager and page transitions.
- **Six animated principle demos** — BLE link-layer state machine, connection events & slave latency, advertising events & scan windows, data encapsulation/decapsulation, LE Secure Connections pairing, and the GFSK modulation waveform. Each has play / pause / single-step / reset / speed control and clickable phase chips with a narrated explanation per frame.
- **Dual protocol stacks** — side-by-side BR/EDR (PHY → Baseband → LMP → HCI → L2CAP → RFCOMM/SDP → GAP/Profiles) and LE (PHY → LL → HCI → L2CAP → SMP/ATT → GATT → GAP), with duties, typical PDUs, and linked terms per layer.
- **Full interaction flows** — playable, pausable, single-stepped sequence diagrams with speed control:
  - Classic: Inquiry → FHS → Paging → ACL Link → LMP → SSP → E0 Encryption → SDP → L2CAP/RFCOMM → SPP data
  - BLE: ADV_IND → Scan → CONNECT_REQ → Connection Event → PHY Update → SMP Pairing → LE Secure Connections ECDH → AES-CCM → Service/Characteristic Discovery → CCCD Subscribe → Notify/Read/Write
- **Spectrum & AFH simulator** — 79 × 1 MHz BR/EDR channels vs 40 × 2 MHz LE channels, Wi-Fi 1/6/11 footprints, clickable interference channels, and live hopping animation.
- **Packet anatomy** — field/bit layout and hex samples for ADV_IND, LL Data, AD structures, ATT PDU, Classic ACL, and L2CAP headers.
- **GATT Lab** — act as a Central: discover services, read/write characteristics, toggle CCCD notifications, and inspect live ATT opcodes and payloads.
- **Connection parameter calculator** — validates Core Spec constraints (`connInterval`, `slaveLatency`, `supervisionTimeout`), estimates slave duty cycle and theoretical goodput across LE 1M/2M/Coded PHYs.
- **71-term bilingual glossary with deep dives** — redesigned as a master–detail view: searchable/categorized term list on the left, structured explanation on the right. 35 terms have hand-written deep dives covering *why it exists*, *how it works* (step by step), *key values*, *technical detail*, *pitfalls*, an analogy and the Core Spec reference; the rest use a derived structured explanation. Cross-references are generated from flows, stack layers, packet layouts and the comparison table, so each term shows where it appears and links back to that page.
- **Design controls** — bilingual UI (ZH / EN, auto-detected), system/light/dark themes, configurable navigation position (left / top / bottom), animated ambient background, responsive layout, no emoji (SVG icons only).

## Tech Stack

- Vite 6 + React 18 + TypeScript
- Pure CSS design system with CSS variables & SVG animations (no heavy animation or UI libraries)
- GitHub Actions + `peaceiris/actions-gh-pages@v4`

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

`vite.config.ts` defaults `base` to `/bluetooth-protocol-visualizer/` for GitHub Pages project sites. Override with `VITE_BASE` if deploying under a different path:

```bash
VITE_BASE=/ npm run build
```

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which installs dependencies with `npm ci`, builds `dist/`, and publishes to the `gh-pages` branch using `GITHUB_TOKEN`. No personal access token is required.

## Project Structure

```text
src/
  components/   # Visualization & interaction components (incl. Glossary)
  pages/
    Animations.tsx   # Animated principles page
    anim/            # Ticker, controls, stage, six SVG/HTML visuals
  data/         # Stacks, flows, terms, termDeep, termRefs, packets, GATT model
  i18n/         # Language, theme, nav position context & localized strings
  router.tsx    # Hash-based page router & page metadata
  styles/       # CSS design system
  App.tsx       # Multi-page shell (breadcrumb, view, pager, footer)
.github/workflows/deploy.yml
```

## Pages

| Route | Content |
| --- | --- |
| `#/` | Hero, overview, content map |
| `#/stack` | Protocol stack layers |
| `#/flow` | Full interaction flow player |
| `#/animations` | Six animated principle demos |
| `#/spectrum` | 2.4 GHz spectrum & AFH |
| `#/packet` | Packet anatomy |
| `#/gatt` | GATT lab |
| `#/calc` | Connection parameter calculator |
| `#/compare` | BR/EDR vs LE |
| `#/glossary` / `#/glossary/<term>` | Glossary with optional term deep link |

## References

Content is derived from public Bluetooth Core Specification concepts (BR/EDR & LE) for educational purposes. See the [Bluetooth SIG Core Specification](https://www.bluetooth.com/specifications/specs/core-specification-6-0/).

## License

[MIT](LICENSE)
