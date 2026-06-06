---
name: fhenix-confidential-erc20-callbacks
description: Production-grade v0.1.2 elite guide to FHERC20 transfers with callbacks.
category: FHERC20 Suite
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Confidential ERC20 Callbacks

## Overview
This skill covers executing atomic token transfers and contract calls using FHERC20's `...AndCall` methods and implementing the `IERC7984Receiver` interface on receiver contracts.

## Interface
Receivers must implement:
```solidity
interface IERC7984Receiver {
    function onConfidentialTransferReceived(
        address operator,
        address from,
        euint64 amount,
        bytes calldata data
    ) external returns (ebool);
}
```
If the function returns encrypted `false`, the entire transfer is reversed.

## AI Agent Prompt
> "Act as a Smart Contract Architect. Write a Staking receiver contract that implements the IERC7984Receiver interface, updates staking records, and rejects unauthorized tokens or senders."
