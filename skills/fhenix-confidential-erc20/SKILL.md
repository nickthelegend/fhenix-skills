---
name: fhenix-confidential-erc20
description: Build FHERC20 (ERC-7984) confidential tokens — encrypted euint64 balances, confidential transfers (InEuint64 + euint64 overloads), the indicator system for wallet compatibility, zero-replacement transfers, inline ACL in _update, mint/burn, amount disclosure, and which ERC20 functions revert.
category: FHERC20 Suite
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Confidential ERC20 (FHERC20 / ERC-7984)

## Overview
FHERC20 implements [ERC-7984](https://eips.ethereum.org/EIPS/eip-7984): token balances and transfer amounts are **encrypted (`euint64`)** while staying ERC20-compatible via an indicator system. Recommended **decimals = 6** (keeps amounts within `euint64` and matches the wrappers). Base + extension contracts live in `@fhenixprotocol/confidential-contracts`.

```solidity
import { FHERC20 } from "@fhenixprotocol/confidential-contracts/contracts/FHERC20/FHERC20.sol";

contract PrivacyToken is FHERC20 {
    constructor() FHERC20("Privacy Token", "PRIV", 6) {}
    function mint(address to, uint64 amount) external { _mint(to, amount); }
    function burn(uint64 amount) external { _burn(msg.sender, amount); }
}
```

## Storage: two parallel systems
```solidity
mapping(address => euint64) private _confidentialBalances; // the real, encrypted balance
mapping(address => uint16)  internal _indicatedBalances;   // 0–9999 activity indicator
```
Plus `_confidentialTotalSupply` (euint64, contract-only) and `_indicatedTotalSupply`.

## Confidential transfers (two overloads)
```solidity
function confidentialTransfer(address to, InEuint64 memory enc) external returns (euint64 transferred); // user input
function confidentialTransfer(address to, euint64 amount)        external returns (euint64 transferred); // contract-to-contract
```
The `euint64` overload requires the caller to be ACL-authorized for `amount` (else `FHERC20UnauthorizedUseOfEncryptedAmount`). Also: `confidentialTransferFrom` (operators), `confidentialTransferAndCall` (callbacks — see related skills).

## Zero-replacement (privacy-preserving)
Transferring/burning **more than your balance does NOT revert** — it moves `0` instead, hiding whether you had funds. In `_update`:
```solidity
transferred = FHE.select(value.lte(_confidentialBalances[from]), value, FHE.asEuint64(0));
```
⚠️ **Always use the returned `euint64 transferred`**, never the requested amount.

## Inline ACL (the critical part of _update)
After each balance change the contract regrants access — miss this and balances become unreadable:
```solidity
FHE.allowThis(_confidentialBalances[from]); FHE.allow(_confidentialBalances[from], from); FHE.allow(transferred, from);
FHE.allowThis(_confidentialBalances[to]);   FHE.allow(_confidentialBalances[to], to);   FHE.allow(transferred, to);
FHE.allow(transferred, msg.sender);
FHE.allowThis(_confidentialTotalSupply);    // total supply: contract-only
```

## Indicator system (wallet compatibility)
`balanceOf(account)` returns a non-confidential **indicator** (0–9999 = 0.0000–0.9999), **not** the real balance; `balanceOfIsIndicator()` returns `true` so wallets/explorers know. Starts `0`, initializes to `7984` (0.7984, ERC-7984 ref) on first interaction, ±1 per received/sent transfer, wraps at 9999. `Transfer` events carry `indicatorTick` (`10^(decimals-4)`, =100 for 6 decimals), never the real amount. Users can `resetIndicatedBalance()`. Read the real balance with `confidentialBalanceOf(account) → euint64` (still encrypted — decrypt via SDK).

## Queries, mint/burn, disclosure
- `confidentialBalanceOf` / `confidentialTotalSupply` → encrypted; `balanceOf` / `totalSupply` → indicators.
- `_mint`/`_burn` (plaintext `uint64`) and `_confidentialMint`/`_confidentialBurn` (already-encrypted `euint64`).
- Optional **amount disclosure**: `requestDiscloseEncryptedAmount(euint64)` then `discloseEncryptedAmount(amount, cleartext, proof)` → emits `AmountDisclosed`.

## ERC20 functions that revert (use the confidential equivalents)
`transfer`, `approve`, `allowance`, `transferFrom` all revert `FHERC20IncompatibleFunction()`. Use `confidentialTransfer` / `setOperator` / `confidentialTransferFrom`. Custom errors include `FHERC20InvalidReceiver/Sender`, `FHERC20ZeroBalance`, `FHERC20UnauthorizedSpender/Caller`.

## Source docs
- [`fhe-library/confidential-contracts/fherc20/overview.mdx`](../fhenix-docs/fhe-library/confidential-contracts/fherc20/overview.mdx) · [`core-features.mdx`](../fhenix-docs/fhe-library/confidential-contracts/fherc20/core-features.mdx) · [`best-practices.mdx`](../fhenix-docs/fhe-library/confidential-contracts/fherc20/best-practices.mdx)
- Related: `fhenix-confidential-erc20-operators`, `-callbacks`, `-wrapper`.

## AI Agent Prompt
> "Write an FHERC20 token (6 decimals) with `mint`/`burn`, explain the indicator system and why `approve`/`transfer` revert, and ensure `_update`-style inline ACL grants plus zero-replacement handling via the returned `transferred`."
