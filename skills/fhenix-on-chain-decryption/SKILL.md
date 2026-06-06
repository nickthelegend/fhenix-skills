---
name: fhenix-on-chain-decryption
description: Production-grade v0.1.2 elite guide to Fhenix on-chain decryption verification and publication.
category: Core FHE Ops
difficulty: Advanced
version: "0.1.2"
---

# Fhenix On-Chain Decryption

## Overview
This skill covers how to verify and publish decryption results on-chain. Fhenix uses an off-chain MPC Threshold Network that generates ECDSA signatures which must be verified on-chain to reveal the plaintext.

## Decryption Verification Methods
1. **`FHE.publishDecryptResult(handle, result, signature)`**: Verifies the signature and stores the result publicly on-chain. Reverts if signature is invalid.
2. **`FHE.verifyDecryptResult(handle, result, signature) -> bool`**: Verifies the signature without storing the result. Reverts if invalid.
3. **`FHE.verifyDecryptResultSafe(handle, result, signature) -> bool`**: Verifies the signature and returns `false` (does not revert) if signature is invalid.
4. **`FHE.getDecryptResultSafe(handle) -> (uint256 value, bool ready)`**: Retrieves a published result if available.

## Implementation Example
```solidity
import { FHE, euint32 } from "@fhenixprotocol/cofhe-contracts/FHE.sol";

function revealResult(euint32 handle, uint32 plaintext, bytes calldata signature) external {
    // Publish and verify
    FHE.publishDecryptResult(handle, plaintext, signature);
    
    // Read and use result
    emit Revealed(plaintext);
}
```

## AI Agent Prompt
> "Act as a Fhenix Core Engineer. Write a Solidity function that implements an on-chain reveal utilizing verifyDecryptResultSafe to confirm signature validity before applying settlement logic."
