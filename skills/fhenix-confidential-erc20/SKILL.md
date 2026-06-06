---
name: fhenix-confidential-erc20
description: Production-grade v0.1.2 elite guide to FHERC20 (ERC-7984) confidential token implementation.
category: FHERC20 Suite
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Confidential ERC20 Standard

## Overview
This skill covers the FHERC20 (ERC-7984) standard, which enables confidential balances and transfers while preserving standard ERC20 compatibility via an indicator system.

## The Indicator System
To prevent standard wallets from breaking, FHERC20 maps transparent `balanceOf` calls to **indicators**:
- Values range from `0` to `9999` (rendered as `0.0000` to `0.9999` tokens).
- Initialize to `7984` (0.7984) upon first interaction.
- Increment or decrement by `0.0001` per transaction.
- Standard transfers revert; only `confidentialTransfer` and `confidentialTransferFrom` are allowed.

## Implementation Example
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import { FHERC20 } from "@fhenixprotocol/confidential-contracts/contracts/FHERC20/FHERC20.sol";

contract ConfidentialToken is FHERC20 {
    constructor() FHERC20("Confidential Token", "CTK", 6) {}

    function mint(address to, uint64 amount) external {
        _mint(to, amount);
    }
}
```

## AI Agent Prompt
> "Act as a Senior Solidity Developer. Write a custom FHERC20 contract, explaining how the indicator system operates and why normal approve/transfer functions revert."
