---
name: fhenix-encrypted-inputs
description: Production-grade v0.1.2 elite guide to Fhenix encrypted input structures and parsing.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Encrypted Inputs

## Overview
This skill covers using type-specific input structures (`InEuint8`, `InEuint32`, `InEbool`, `InEaddress`) to accept encrypted arguments from transactions and parsing them into on-chain handles.

## Implementation
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import { FHE, euint32, InEuint32 } from "@fhenixprotocol/cofhe-contracts/FHE.sol";

contract InputReceiver {
    euint32 private storedValue;

    function receiveInput(InEuint32 calldata encryptedInput) external {
        // Parse raw calldata input structure to FHE handle
        euint32 value = FHE.asEuint32(encryptedInput);
        
        // Save state
        storedValue = value;
        
        // Authorize contract access
        FHE.allowThis(storedValue);
    }
}
```

## AI Agent Prompt
> "Act as a Fhenix Smart Contract Architect. Write a Solidity function that accepts an InEaddress and an InEuint64, parses them using FHE.asEaddress and FHE.asEuint64, and updates the contract's allowed states."
