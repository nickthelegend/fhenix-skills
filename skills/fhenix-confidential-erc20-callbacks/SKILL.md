---
name: fhenix-confidential-erc20-callbacks
description: Atomic FHERC20 transfers with callbacks — the four ...AndCall functions and the IERC7984Receiver.onConfidentialTransferReceived hook returning ebool (false reverses the transfer). Covers accept/reject patterns, data passing, reversion rules, and reentrancy/validation security.
category: FHERC20 Suite
difficulty: Advanced
version: "0.1.2"
---

# Fhenix Confidential ERC20 Callbacks

## Overview
`...AndCall` transfers move tokens **and** notify the recipient contract atomically — the recipient can accept or reject, enabling staking/swaps/escrow in one tx. Four functions:
```solidity
confidentialTransferAndCall(address to, InEuint64|euint64 value, bytes data) returns (euint64 transferred);
confidentialTransferFromAndCall(address from, address to, InEuint64|euint64 value, bytes data) returns (euint64 transferred);
```
(`...From...` variants require operator permission — see `fhenix-confidential-erc20-operators`.)

## The receiver interface (required for contract recipients)
```solidity
interface IERC7984Receiver {
    function onConfidentialTransferReceived(
        address operator,  // who initiated (msg.sender of ...AndCall)
        address from,      // source of tokens
        euint64 amount,    // encrypted amount
        bytes calldata data
    ) external returns (ebool); // FHE.asEbool(true)=accept, false=REVERSE the transfer
}
```
⚠️ Returning encrypted **`false` reverses** the whole transfer (tokens return to sender).

## Flow & reversion rules
Transfer executes → if `to` has code, FHERC20 calls `onConfidentialTransferReceived` → evaluates the `ebool`. **Reverts** if: recipient is a contract without the interface, the callback reverts, or it returns encrypted `false`. **Succeeds** if: recipient is an EOA, or the callback returns `FHE.asEbool(true)`.

## Patterns
```solidity
// Staking pool: accept only our token, credit the staker, regrant ACL
function onConfidentialTransferReceived(address operator, address from, euint64 amount, bytes calldata data)
    external override returns (ebool)
{
    if (msg.sender != address(stakingToken)) return FHE.asEbool(false); // validate token
    stakedBalances[from] = stakedBalances[from] + amount;
    FHE.allowThis(stakedBalances[from]); FHE.allow(stakedBalances[from], from); // ACL!
    if (data.length > 0) _processStakingData(from, data);
    return FHE.asEbool(true);
}
```
Pass context via `data` (abi-encode off-chain, `abi.decode` in the callback). Reject (`return FHE.asEbool(false)`) rather than revert for better UX.

## Security
- **Reentrancy:** callback runs after the balance move but before tx completion — use OZ `ReentrancyGuard` + checks-effects-interactions if you make external calls.
- **Validate** `msg.sender` (token), `from`/`operator`, and `data` length/shape before acting; reject on mismatch.
- **Gas:** keep callbacks simple — they run within the transfer's gas budget.

## Source docs
- [`fhe-library/confidential-contracts/fherc20/transfer-callbacks.mdx`](../fhenix-docs/fhe-library/confidential-contracts/fherc20/transfer-callbacks.mdx)
- [`fhe-library/confidential-contracts/fherc20/best-practices.mdx`](../fhenix-docs/fhe-library/confidential-contracts/fherc20/best-practices.mdx)

## AI Agent Prompt
> "Write a `ReentrancyGuard`-protected `IERC7984Receiver` staking pool: validate the token via `msg.sender`, credit `from` with the encrypted `amount`, regrant ACL with `allowThis`/`allow`, decode optional lock-duration `data`, and reject invalid transfers by returning `FHE.asEbool(false)`."
