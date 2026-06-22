---
name: fhenix-confidential-erc20-operators
description: FHERC20's time-based operator model replacing ERC20 allowances — setOperator(addr, uint48 until), isOperator, confidentialTransferFrom. Covers why (no amount leakage), full-access risk + short expirations, unix-seconds timing, front-running safety, and multiple operators.
category: FHERC20 Suite
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Confidential ERC20 Operators

## Overview
Traditional `approve(spender, amount)` leaks the approved amount — useless for confidential tokens. FHERC20 replaces it with **operators**: a holder grants an address full move-access until an expiration timestamp, revealing no amount.

```solidity
function setOperator(address operator, uint48 until) external;          // grant/extend/revoke
function isOperator(address holder, address spender) external view returns (bool);
function confidentialTransferFrom(address from, address to, InEuint64 memory inValue) external returns (euint64);
```

## Setting / revoking (uint48 unix seconds)
```solidity
token.setOperator(dex, uint48(block.timestamp + 1 hours)); // grant 1h
token.setOperator(dex, uint48(block.timestamp));           // revoke now (expire)
token.setOperator(dex, type(uint48).max);                  // indefinite (year 8921556) — avoid
```
`isOperator` returns `_operators[holder][spender] >= block.timestamp` — permissions **auto-expire**, no gas-costly revocation needed.

## Using it
```solidity
function confidentialTransferFrom(address from, address to, euint64 value) external returns (euint64) {
    if (!isOperator(from, msg.sender)) revert FHERC20UnauthorizedSpender(from, msg.sender);
    return _transfer(from, to, value);
}
```
Typical flow: holder `setOperator(dex, +5 minutes)` → `dex.swap(...)` calls `confidentialTransferFrom` → permission lapses automatically.

## ⚠️ Security: operators have FULL access
An operator can move the holder's **entire balance**, not a capped amount:
- Use the **shortest viable expiration** (5–10 min for one tx, ~1 day for recurring); avoid `type(uint48).max`.
- Only authorize **trusted** addresses/contracts; surface active operators in your UI.
- Timestamps: **unix seconds**, not ms — `Math.floor(Date.now()/1000) + 3600`, not `Date.now() + 3600000`.
- **Front-running safe**: operator changes are binary + atomic (no approve/transferFrom race).
- **Multiple operators** allowed simultaneously, each independent and full-access — track them.

```typescript
await token.connect(holder).setOperator(dex, Math.floor(Date.now()/1000) + 600); // 10 min
const [encAmount] = await cofheClient.encryptInputs([Encryptable.uint64(100n)]).execute();
await token.connect(dex).confidentialTransferFrom(holder.address, recipient, encAmount);
```

## Source docs
- [`fhe-library/confidential-contracts/fherc20/operators.mdx`](../fhenix-docs/fhe-library/confidential-contracts/fherc20/operators.mdx)
- [`fhe-library/confidential-contracts/fherc20/best-practices.mdx`](../fhenix-docs/fhe-library/confidential-contracts/fherc20/best-practices.mdx)
- Related: `fhenix-confidential-erc20`, `fhenix-confidential-erc20-callbacks`.

## AI Agent Prompt
> "Write a TS workflow granting a DEX a 5-minute operator window with `setOperator` (unix seconds), executing `confidentialTransferFrom`, and explain the full-access risk and why short expirations + trusted-only grants matter."
