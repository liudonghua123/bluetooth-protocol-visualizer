# Bluetooth Protocol Atlas

[中文文档](README.zh-CN.md)

An interactive, animated explainer for **Bluetooth Classic (BR/EDR)** and **Bluetooth Low Energy (LE)** — from 2.4 GHz radio channels to GATT attributes, with step-by-step handshake timelines, byte-level packet anatomy, and a searchable 71-term glossary.

**Live site:** https://liudonghua123.github.io/bluetooth-protocol-visualizer/

## Features

- **Dual protocol stacks** — side-by-side BR/EDR (PHY → Baseband → LMP → HCI → L2CAP → RFCOMM/SDP → GAP/Profiles) and LE (PHY → LL → HCI → L2CAP → SMP/ATT → GATT → GAP), with duties, typical PDUs, and linked terms per layer.
- **Full interaction flows** — playable, pausable, single-stepped sequence diagrams with speed control:
  - Classic: Inquiry → FHS → Paging → ACL Link → LMP → SSP → E0 Encryption → SDP → L2CAP/RFCOMM → SPP data
  - BLE: ADV_IND → Scan → CONNECT_REQ → Connection Event → PHY Update → SMP Pairing → LE Secure Connections ECDH → AES-CCM → Service/Characteristic Discovery → CCCD Subscribe → Notify/Read/Write
- **Spectrum & AFH simulator** — 79 × 1 MHz BR/EDR channels vs 40 × 2 MHz LE channels, Wi-Fi 1/6/11 footprints, clickable interference channels, and live hopping animation.
- **Packet anatomy** — field/bit layout and hex samples for ADV_IND, LL Data, AD structures, ATT PDU, Classic ACL, and L2CAP headers.
- **GATT Lab** — act as a Central: discover services, read/write characteristics, toggle CCCD notifications, and inspect live ATT opcodes and payloads.
- **Connection parameter calculator** — validates Core Spec constraints (`connInterval`, `slaveLatency`, `supervisionTimeout`), estimates slave duty cycle and theoretical goodput across LE 1M/2M/Coded PHYs.
- **71-term bilingual glossary** — categorized, searchable, and cross-linked from every diagram and flow step.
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
  components/   # Visualization & interaction components
  data/         # Protocol stacks, flows, terms, packet specs, GATT model
  i18n/         # Language, theme, nav position context & localized strings
  styles/       # CSS design system
  App.tsx
.github/workflows/deploy.yml
```

## References

Content is derived from public Bluetooth Core Specification concepts (BR/EDR & LE) for educational purposes. See the [Bluetooth SIG Core Specification](https://www.bluetooth.com/specifications/specs/core-specification-6-0/).

## License

[MIT](LICENSE)
