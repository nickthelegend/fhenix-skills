---
name: fhenix-encrypted-conditionals
description: Branchless conditionals with FHE.select (the encrypted ternary) and why if/else and require can't run on encrypted conditions (timing leakage, both branches evaluate). Covers min/max, conditional updates, threshold caps, select chaining, and the require rule.
category: Core FHE Ops
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Encrypted Conditionals

## Overview
You **cannot** use `if/else` or `require` on encrypted conditions — the value is hidden, and branching/reverting based on it leaks information through execution paths and timing (like a non-constant-time crypto routine). Instead use **`FHE.select`**, the encrypted ternary:

```solidity
// FHE.select(ebool condition, T ifTrue, T ifFalse) -> T   (T = any encrypted type, incl. eaddress)
euint32 max = FHE.select(a.gt(b), a, b);
```
Both branches are always evaluated; the correct result is chosen homomorphically without revealing which.

## Don't / Do
```solidity
// ❌ leaks info — both the branch taken and timing are observable
if (a.gt(b)) { max = a; } else { max = b; }

// ✅ constant-time, no leakage
ebool isHigher = a.gt(b);
euint32 max = FHE.select(isHigher, a, b);
```

## Common patterns
```solidity
euint32 max = FHE.select(a.gt(b), a, b);                     // max
euint32 min = FHE.select(a.lt(b), a, b);                     // min
euint32 next = FHE.select(shouldUpdate, newValue, current);  // conditional update
euint32 capped = FHE.select(value.gt(cap), cap, value);      // threshold cap
euint32 fee = FHE.mul(amount, FHE.select(isPremium, PREMIUM, STANDARD)); // tiered fee
```

## Chaining for multiple conditions
Each `select` chooses between two values; nest them:
```solidity
euint32 temp  = FHE.select(cond1, valueA, valueB);
euint32 final = FHE.select(cond2, temp, valueC);
```

## `require` rule
Only `require` on **plaintext** conditions (access control, address checks). Never on encrypted ones — `FHE.decrypt` was removed; decryption is off-chain only.
```solidity
require(msg.sender == owner, "Not authorized");          // ✅ plaintext
euint32 r = FHE.select(encryptedCondition, valueA, valueB); // ✅ encrypted logic
```

## Performance note
Because both branches execute, expensive computations in either path always run — precompute or simplify where possible.

## Source docs
- [`fhe-library/core-concepts/conditions.mdx`](../fhenix-docs/fhe-library/core-concepts/conditions.mdx)
- [`fhe-library/core-concepts/require.mdx`](../fhenix-docs/fhe-library/core-concepts/require.mdx)
- [`fhe-library/reference/fhe-sol/comparison.mdx`](../fhenix-docs/fhe-library/reference/fhe-sol/comparison.mdx) (select)

## AI Agent Prompt
> "Refactor a Solidity function that uses `if/else` on user balances into branchless `FHE.select` logic, keeping `require` only for the plaintext owner check, and chain two `select`s for a two-condition decision."
