# Fhenix Skills Demos

This guide provides step-by-step commands to deploy and run tests on the example DApps in the `EXAMPLES/` directory.

## Prerequisite
Ensure you have `pnpm` or `npm` installed.

## 1. Counter DApp
Contains view-decryptions and published transaction decryptions.
```bash
cd EXAMPLES/counter-dapp
pnpm install
pnpm test
```

## 2. Confidential Token (FHERC20)
Demonstrates the ERC-7984 standard with time-based operators.
```bash
cd EXAMPLES/fherc20-dapp
pnpm install
pnpm test
```

## 3. Confidential Sealed-Bid Auction
Demonstrates FHE.max, FHE.gt, FHE.select, and the public reveal workflow.
```bash
cd EXAMPLES/auction-dapp
pnpm install
pnpm test
```
