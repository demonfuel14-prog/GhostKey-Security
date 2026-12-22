# GhostKey Security

GhostKey is a read-only Solana security research workspace published with GitHub Pages.

## Workspace tools
- Token security scan: mint and freeze authority checks, largest-account concentration, token program details, selected Token-2022 extension parsing, and indexed market data.
- Wallet intelligence: public wallet balance and recent signature activity.
- Creator history: limited sampling of recent public transactions for supported parsed mint-initialization instructions.
- Liquidity review: indexed pool data and third-party lock indicators with explicit source and verification caveats.
- Token comparison: side-by-side market snapshots for two to four mints.
- Watchlist and alerts: browser-local token list and 30-second price / top-account snapshot comparisons while the page is open.
- Reports: fixed snapshot links and downloadable text reports from the latest token scan.
- Scan history: browser-local scan summaries.

## Architecture
- `index.html`: accessible page structure and main research workspace.
- `assets/styles.css`: responsive design system and screen styling.
- `assets/app.js`: existing scanner logic, public data-provider requests, tab behavior and browser-local features.
- `trailer/`: earlier editorial product explainer, retained as a separate page.

Open `index.html` locally or publish the repository root with GitHub Pages. The Pages workflow deploys from `main`.

## Data sources
- Solana mainnet-beta public JSON-RPC, with provider fallback.
- DexScreener public token-pairs API.
- RugCheck public report endpoints for third-party risk and liquidity-lock context.

## Privacy and safety
- No wallet connection is required.
- The site does not ask for or process seed phrases or private keys.
- Watchlist, alert snapshots and scan history are stored in this browser's local storage.
- Watch checks run only while the page is open. There are no server-side background alerts.
- Official project wallet disclosure indicates project affiliation only. It is not exempt from the scanner's checks and is not a safety endorsement.

## Limitations
GhostKey is an informational tool, not a security audit, investment recommendation or guarantee. RPC/provider availability and rate limits can affect results. Holder accounts are not necessarily beneficial owners. Liquidity does not prove an LP lock, and a provider-reported lock percentage is not an independent audit. Creator history is a limited sample and may miss other token creation flows. Selected Token-2022 extensions are decoded where supported; unsupported settings remain unknown. Missing data is unknown, not a pass. Always verify important findings independently.
