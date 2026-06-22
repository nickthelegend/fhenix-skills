---
name: fhenix-confidential-erc20-wrapper
description: Shield/unshield ERC20 or native ETH/WETH into confidential FHERC20 — FHERC20ERC20Wrapper.shield / FHERC20NativeWrapper.shieldNative, rate-based decimal normalization, and the 3-step unshield→decrypt→claim flow (allowPublic, decryptForTx, claimUnshielded + batch). Covers token-compat and zero-replacement caveats.
category: FHERC20 Suite
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Confidential ERC20 Wrapper

## Overview
Wrappers add a privacy layer over existing tokens: deposit a transparent ERC20/native token, receive a confidential FHERC20 (**shield**); reverse it later (**unshield**). 1:1 backed, decimals normalized to fit `euint64`.

| Wrapper | Shields | Shield fn | Underlying |
| --- | --- | --- | --- |
| `FHERC20ERC20Wrapper` | any standard ERC20 | `shield(to, amount)` | ERC20 |
| `FHERC20NativeWrapper` | ETH / WETH | `shieldNative(to)` payable / `shieldWrappedNative(to, value)` | native / WETH |

## Rate & decimals
Confidential decimals default to **6**. `rate() = 10^(underlyingDecimals − 6)` (e.g. 18→`10^12`). Shielding truncates to the nearest multiple of `rate()`; native dust below the threshold is refunded. ⚠️ **Not supported:** rebasing or fee-on-transfer/deflationary tokens.

## Shield
```solidity
function shield(address to, uint256 amount) external returns (euint64);
```
```javascript
await erc20.approve(wrapper.address, amount);     // ERC20: approve first
await wrapper.shield(recipient, amount);
// native:
await nativeWrapper.shieldNative(recipient, { value: ethers.parseEther("1.0") });
```
ERC20 wrapper also supports single-tx **ERC1363** `transferAndCall` direct shielding (no separate approve).

## Unshield = 3 steps (burn → decrypt → claim)
**1. On-chain burn + create claim** — burns confidential tokens, calls `FHE.allowPublic(burned)`, records a claim:
```solidity
function unshield(address from, address to, uint64 amount) external returns (euint64); // caller = from or its operator
```
**2. Off-chain decrypt** (no permit, since `allowPublic`):
```typescript
const claims = await wrapper.getUserClaims(myAddr);
const r = await client.decryptForTx(claims[0].ctHash).withoutPermit().execute();
```
**3. On-chain claim with proof** — verifies via `FHE.verifyDecryptResult`, transfers underlying (× rate):
```solidity
function claimUnshielded(bytes32 unshieldRequestId, uint64 cleartext, bytes calldata proof) external;
```
```typescript
await wrapper.claimUnshielded(r.ctHash, r.decryptedValue, r.signature);
```
**Batch:** `claimUnshieldedBatch(ids[], cleartexts[], proofs[])` for multiple pending claims.

## Claim data
`struct Claim { address to; bytes32 ctHash; uint64 requestedAmount; uint64 decryptedAmount; bool claimed; }`. Read via `getClaim(ctHash)` / `getUserClaims(user)`. Events: `Unshielded`, `ClaimedUnshielded`, `ShieldedNative`.

## Caveats
- **Zero-replacement:** unshielding more than your balance burns `0` → you get a zero claim. Verify balance first.
- **Rate truncation:** amounts not aligned to `rate()` lose the remainder on shield.

## Deploy
```solidity
contract MyTokenWrapper is FHERC20ERC20Wrapper {
    constructor(IERC20 underlying) FHERC20ERC20Wrapper(underlying, "Shielded MTK", "sMTK") {}
}
contract ShieldedETH is FHERC20NativeWrapper {
    constructor(address weth) FHERC20NativeWrapper(weth, "Shielded ETH", "sETH") {}
}
```

## Source docs
- [`fhe-library/confidential-contracts/fherc20/fherc20-wrapper.mdx`](../fhenix-docs/fhe-library/confidential-contracts/fherc20/fherc20-wrapper.mdx)
- Decrypt/claim: see `fhenix-client-sdk-decryption-tx`, `fhenix-on-chain-decryption`.

## AI Agent Prompt
> "Explain the 3-step unshield flow and write a TS script that calls `unshield`, reads the claim `ctHash` via `getUserClaims`, `decryptForTx().withoutPermit()`, then `claimUnshielded` — plus a batch variant for multiple claims."
