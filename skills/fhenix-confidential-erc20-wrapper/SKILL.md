---
name: fhenix-confidential-erc20-wrapper
description: Production-grade v0.1.2 elite guide to FHERC20 token wrapping, shielding, and unshielding.
category: FHERC20 Suite
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Confidential ERC20 Wrapper

## Overview
This skill covers wrapping transparent ERC20 or native ETH/WETH tokens into private FHERC20 tokens (shielding), and burning them to withdraw standard tokens via a claim system (unshielding).

## Shielding
deposits transparent tokens and mints FHERC20. Decimals are normalized to fit within `euint64` (usually capped at 6 decimals).
```solidity
function shield(address to, uint256 amount) external returns (euint64);
```

## Unshielding
A 3-step process:
1. **On-chain**: Burn FHERC20 and mark as public decryptable: `wrapper.unshield(...)`.
2. **Off-chain**: Client requests decryption of the burned amount using `decryptForTx`.
3. **On-chain**: User claims the underlying tokens with proof: `wrapper.claimUnshielded(requestId, cleartext, proof)`.

## AI Agent Prompt
> "Act as a Fhenix Blockchain Architect. Explain the 3-step unshielding claim system and write a complete TypeScript client script that unshields, decrypts, and claims the underlying ERC20 tokens."
