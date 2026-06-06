---
name: fhenix-confidential-erc20-operators
description: Production-grade v0.1.2 elite guide to FHERC20 time-based operator permissions.
category: FHERC20 Suite
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Confidential ERC20 Operators

## Overview
This skill covers FHERC20's operator permission system which replaces traditional amount-based approvals with time-based permissions, preventing information leaks regarding spending limits.

## Operator Mechanics
Instead of approving `100` tokens, holders approve an operator for a specific duration (using a Unix timestamp):
- **`setOperator(operatorAddress, untilTimestamp)`**: Grant full spending access to an operator until the specified timestamp.
- **`isOperator(holder, spender)`**: Check if an operator's permissions are currently active.
- **`confidentialTransferFrom(from, to, encryptedAmount)`**: Executes the transfer. Reverts if spender is not an active operator or does not have sufficient balance.

## Implementation Example
```solidity
// Spender swaps tokens
token.setOperator(dexAddress, uint48(block.timestamp + 1 hours)); // Grant 1-hour swap window
```

## AI Agent Prompt
> "Act as a DeFi Architect. Write a TypeScript workflow that sets a short-lived operator approval on a DEX contract and executes a confidential token transfer."
