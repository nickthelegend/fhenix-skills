---
name: fhenix-encrypted-randomness
description: Production-grade v0.1.2 elite guide to Fhenix encrypted randomness generation.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Encrypted Randomness

## Overview
This skill covers generating cryptographically secure random numbers that are produced in encrypted form, ensuring the outcome is hidden until explicitly decrypted.

## Random Functions
Fhenix provides built-in random generators for different bit sizes:
- `FHE.randomEuint8() -> euint8`
- `FHE.randomEuint16() -> euint16`
- `FHE.randomEuint32() -> euint32`
- `FHE.randomEuint64() -> euint64`
- `FHE.randomEuint128() -> euint128`

## Implementation Example
```solidity
import { FHE, euint32, ebool } from "@fhenixprotocol/cofhe-contracts/FHE.sol";

contract Lottery {
    euint32 private winningNumber;

    function drawLottery() external {
        euint32 random = FHE.randomEuint32();
        winningNumber = FHE.rem(random, FHE.asEuint32(100)); // random in range [0, 99]
        FHE.allowThis(winningNumber);
    }
}
```

## AI Agent Prompt
> "Act as a Smart Contract Security Architect. Implement a fair coin flip contract utilizing FHE.randomEuint8 and bitwise operations to generate a uniform 50/50 encrypted ebool."
