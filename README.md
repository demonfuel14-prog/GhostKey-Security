# GhostKey Security

A static, read-only Solana security dashboard.

## Features
- SPL mint account inspection for mint and freeze authorities.
- Largest token-account concentration snapshot.
- DexScreener pair liquidity and 24-hour volume lookup.
- Basic public wallet balance and recent-signature lookup.
- Explicit developer-wallet disclosure without security-score exemptions.

## Run
Open `index.html` in a browser or publish the repository root with GitHub Pages.

## Data sources
- Solana mainnet-beta public JSON-RPC
- DexScreener public token-pairs API

## Limitations
This is an early-stage informational scanner, not an audit or guarantee. It does not identify beneficial owners, fully decode every Token-2022 extension, inspect all transactions, or guarantee liquidity safety. RPC/provider coverage and rate limits may affect results. Unknown checks are not passed checks. Never enter a seed phrase or private key.

## Configuration
The disclosed developer wallet is configured in `index.html`. The project's token mint is intentionally unset until the token is launched.
