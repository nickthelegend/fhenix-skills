---
name: fhenix-best-practices
description: Production-grade v0.1.2 elite guide to best practices for writing secure Fhenix smart contracts.
category: Foundation
difficulty: Advanced
version: "0.1.2"
---

# Fhenix FHE Best Practices

## Overview
This skill describes security paradigms, timing protections, and logic guidelines for writing Fully Homomorphic Encryption smart contracts on Fhenix.

## Guidelines
1. **Branchless Programming**: Never use `if (ebool)` or `while (ebool)` on encrypted conditions. Use `FHE.select` to process both outcomes in constant-time.
2. **Access Control**: Always register permissions on updated state handles using `FHE.allowThis()` and `FHE.allow()`.
3. **No Overflow Checks**: Arithmetic is unchecked by default. Design application boundaries to handle wrap-around.
4. **Division by Zero**: Division/Remainder by zero returns the maximum type value (e.g. `255` for `euint8`) to prevent leaking information. Check inputs where necessary.

## AI Agent Prompt
> "Act as a FHE Smart Contract Security Auditor. Analyze this Solidity contract to find any information leaks through gas usage, conditional branching, or division-by-zero vulnerabilities."
