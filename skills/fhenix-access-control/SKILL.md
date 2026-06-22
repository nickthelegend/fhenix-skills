---
name: fhenix-access-control
description: The CoFHE ACL — why every ciphertext handle is permissioned, the six allow* grants (allowThis/allowSender/allow/allowTransient/allowPublic) plus isAllowed/isPubliclyAllowed, default transaction-scoped access, the ACLNotAllowed revert, and how ACL gates decryption.
category: Core FHE Ops
difficulty: Advanced
version: "0.1.2"
---

# Fhenix FHE Access Control (ACL)

## Why it exists
Every FHE operation verifies the caller has explicit permission for **all** input ciphertext handles. Without this, anyone could observe a handle and reuse/decrypt it. Each chain has a deployed `ACL.sol` tracking ownership:
```solidity
mapping(uint128 handle => mapping(address account => bool)) persistedAllowedPairs;
```
Operating on a handle you lack permission for reverts with **`ACLNotAllowed`**:
```solidity
FHE.add(notAllowedCt, allowedCt); // reverts ACLNotAllowed
```

## Default access
A newly created handle is accessible to the contract that created it **only for the current transaction**. Any access beyond that (future txs, other addresses, decryption) must be **explicitly granted**.

## The six grants
| Function | Grants access to | Lifetime |
| --- | --- | --- |
| `FHE.allowThis(ct)` | this contract (`address(this)`) | persistent |
| `FHE.allowSender(ct)` | `msg.sender` | persistent |
| `FHE.allow(ct, addr)` | a specific address | persistent |
| `FHE.allowTransient(ct, addr)` | a specific address | this tx only (cross-contract calls) |
| `FHE.allowPublic(ct)` | anyone (eligible for public decryption) | persistent |

Checks: `FHE.isAllowed(ct, addr) → bool`, `FHE.isPubliclyAllowed(ct) → bool`. Works on all encrypted types.

## The golden rule
**Call `FHE.allowThis()` after modifying any encrypted state variable** — otherwise the contract can't use it in a later transaction (the #1 source of FHE bugs). Grant `FHE.allow(ct, user)` so a user can query/decrypt their own value.

```solidity
function transfer(address to, InEuint32 memory inAmount) public {
    euint32 amount = FHE.asEuint32(inAmount);
    euint32 newFrom = FHE.sub(_balances[msg.sender], amount);
    euint32 newTo   = FHE.add(_balances[to], amount);
    FHE.allowThis(newFrom); FHE.allowThis(newTo);   // contract retains access
    FHE.allow(newFrom, msg.sender); FHE.allow(newTo, to); // users can read their balances
    _balances[msg.sender] = newFrom; _balances[to] = newTo;
}
```

## ACL governs decryption
- `allowPublic(ct)` → anyone may `decryptForTx(...).withoutPermit()` (e.g. unshield/auction reveal). It does **not** reveal immediately — the value only becomes public when someone submits plaintext+signature via `publishDecryptResult`/`verifyDecryptResult`.
- `allow`/`allowSender` → only that address may request decryption, and must supply a `.withPermit(...)`.
- No grant → decryption requests are denied.

## Best practices
- **Least privilege** — avoid `allowPublic` unless the value is truly meant to be public.
- **Transient for cross-contract** — prefer `allowTransient` over permanent grants when calling another contract within a tx.
- Grant access **immediately** after creating/modifying a ciphertext.

## Source docs
- [`fhe-library/core-concepts/access-control.mdx`](../fhenix-docs/fhe-library/core-concepts/access-control.mdx)
- [`fhe-library/reference/fhe-sol/access-control.mdx`](../fhenix-docs/fhe-library/reference/fhe-sol/access-control.mdx)
- [`tutorials/acl-usage-examples.mdx`](../fhenix-docs/tutorials/acl-usage-examples.mdx) · [`deep-dive/cofhe-components/acl.mdx`](../fhenix-docs/deep-dive/cofhe-components/acl.mdx)

## AI Agent Prompt
> "Audit this contract for missing `FHE.allowThis`/`FHE.allow` after encrypted state updates, flag any over-broad `allowPublic`, and recommend `allowTransient` where a handle is passed to another contract within the same transaction."
