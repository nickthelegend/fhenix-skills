---
name: fhenix-on-chain-errors
description: Production-grade v0.1.2 elite guide to decoding Fhenix on-chain Solidity FHE errors.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix On-Chain Errors

## Overview
This skill covers common on-chain Solidity reverts and how to decode cryptic reverts using the `@fhenixprotocol/cofhe-errors` package.

## Decoding Custom Reverts
If an FHE operation reverts, EVM returns a selector hex hash (e.g. `0x118cdaa7`). You can decode this instantly:
```bash
npx cofhe-errors 0x118cdaa7
```

## Common Solidity FHE Errors
- **`DirectAllowForbidden`**: Triggered when trying to allow a handle outside of the Task Manager.
- **`InvalidTypeOrSecurityZone`**: Occurs when mixing incompatible FHE types (e.g. `euint8` and `euint32`) in operations.
- **`SenderNotAllowed`**: Triggered when the sender attempts to execute FHE operations on handles they do not have permissions for.
- **`DirectAllowForbidden`**: Occurs when trying to update permissions directly instead of using TaskManager.

## AI Agent Prompt
> "Act as a Fhenix Smart Contract Auditor. Explain what causes the DirectAllowForbidden error on-chain, and how to resolve it by using the proper TaskManager allow methods."
