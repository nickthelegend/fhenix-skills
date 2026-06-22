---
name: fhenix-encrypted-inputs
description: Accept client-encrypted inputs (InEuint8..128, InEbool, InEaddress) in Solidity and convert them to compute types with FHE.asE...(). Covers why InE* carries ZK-verifier metadata, why never to store InE* in state, and the transfer/vote/setting input patterns.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Encrypted Inputs

## Overview
Confidential contracts receive user data as **encrypted input structs** (`InEuint32`, `InEbool`, `InEaddress`, …) produced client-side by `@cofhe/sdk` `encryptInputs`. These structs carry extra metadata used by the **ZK-Verifier** to authenticate and validate the ciphertext. Before use, convert them to a regular encrypted (compute) type with `FHE.asE…()`.

```solidity
function transfer(address to, InEuint32 memory inAmount) public returns (euint32) {
    euint32 amount = FHE.asEuint32(inAmount);  // InEuint32 → euint32
    // ...now store / compute on `amount`
}
```

## InE* vs euint*
- `InEuintXX` = **user input** (authenticated, validated by the ZK-Verifier). 
- `euintXX` = **compute type** (a handle you operate on / store).
- ⚠️ **Never store `InE*` in contract state** — the extra metadata raises gas and can cause unexpected behavior. Always convert with `FHE.asE…()` first.

## Conversion is per-type
```solidity
euint8   v  = FHE.asEuint8(inEuint8);
euint64  v  = FHE.asEuint64(inEuint64);
ebool    b  = FHE.asEbool(inEbool);
eaddress a  = FHE.asEaddress(inEaddress);
```

## Full pattern (with ACL)
```solidity
function transfer(address to, InEuint32 memory inAmount) public returns (euint32 transferred) {
    euint32 amount = FHE.asEuint32(inAmount);
    euint32 toBalance   = _balances[to];
    euint32 fromBalance = _balances[msg.sender];
    _updateBalance(to,          FHE.add(toBalance, amount));
    _updateBalance(msg.sender,  FHE.sub(fromBalance, amount));
    // _updateBalance must call FHE.allowThis(...) on the new ciphertexts — see fhenix-access-control
}
```
More: `castEncryptedVote(InEbool)` → `FHE.asEbool(...)`; `updateUserSetting(InEuint8)` → `FHE.asEuint8(...)`.

## Common pitfalls
- Forgetting `FHE.asE…()` and trying to compute on the `InE*` directly.
- Mismatched widths — the `InEuintXX` width must match what the client encrypted (`Encryptable.uint32` → `InEuint32`).
- Forgetting to re-grant ACL access (`allowThis`/`allow`) on the resulting ciphertexts.

## Source docs
- [`fhe-library/core-concepts/inputs.mdx`](../fhenix-docs/fhe-library/core-concepts/inputs.mdx)
- [`fhe-library/reference/fhe-sol/type-conversion.mdx`](../fhenix-docs/fhe-library/reference/fhe-sol/type-conversion.mdx)
- [`deep-dive/cofhe-components/zk-verifier.mdx`](../fhenix-docs/deep-dive/cofhe-components/zk-verifier.mdx)
- Client side: see `fhenix-client-sdk-encryption`.

## AI Agent Prompt
> "Write a Solidity function accepting `InEaddress` and `InEuint64`, converting both with `FHE.asEaddress`/`FHE.asEuint64`, updating state, and granting ACL access — without ever storing the `InE*` structs."
