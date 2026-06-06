---
name: fhenix-trivial-encryption
description: Production-grade v0.1.2 elite guide to Fhenix trivial encryption.
category: Core FHE Ops
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Trivial Encryption

## Overview
This skill covers trivial encryption, where plaintext values are converted into ciphertext handles on-chain.

## What is Trivial Encryption?
Trivial encryption takes a public value (e.g. `uint32`) and encrypts it on-chain into FHE types using `FHE.asEuintXX()`. 
```solidity
euint32 delta = FHE.asEuint32(1);
```
*Note: Trivial encryption does NOT make a public value confidential, since the input was public. To maintain full confidentiality, values must be encrypted client-side and submitted as `InEuintXX`.*

## AI Agent Prompt
> "Act as a Fhenix Smart Contract Developer. Explain the difference between client-side encryption and on-chain trivial encryption, and show why a delta of 1 is safe to trivialize in a counter contract."
