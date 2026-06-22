---
name: fhenix-client-sdk-setup
description: Install @cofhe/sdk and create/connect a CoFHE client (viem, Ethers v5/v6, wagmi). Covers package versions, runtime entrypoints (web/node), config, connection lifecycle, and account switching. Do this before any encrypt/decrypt/permit work.
category: Foundation
difficulty: Intermediate
version: "0.1.2"
---

# Fhenix Client SDK — Setup

## Overview
`@cofhe/sdk` is the TypeScript client for CoFHE: encrypt inputs, manage permits, decrypt outputs. The SDK speaks **viem** internally; Ethers/wagmi are supported via adapters. Setup lifecycle: **create config → create client → connect → manage connection**.

## Install
```bash
npm install @cofhe/sdk@^0.5.2 @fhenixprotocol/cofhe-contracts@^0.1.3
```
| Package | Version | Purpose |
| --- | --- | --- |
| `@cofhe/sdk` | `^0.5.2` | Client encryption/decryption/permits |
| `@fhenixprotocol/cofhe-contracts` | `^0.1.3` | `FHE.sol` Solidity library imported by contracts |

**Prerequisites:** Node 18+, TypeScript 5+, Viem 2+. `cofhe-contracts@0.1.3` requires `@cofhe/sdk >= 0.5.1`.
Add `@cofhe/hardhat-plugin@^0.5.2` (Hardhat) or `@cofhe/foundry-plugin@^0.5.2` + `@cofhe/mock-contracts@^0.5.2` (Foundry) for testing — see the plugin skills.

## Runtime entrypoints (pick the one matching your runtime)
```typescript
import { createCofheConfig, createCofheClient } from '@cofhe/sdk/web';   // Browser (React/Next)
import { createCofheConfig, createCofheClient } from '@cofhe/sdk/node';  // Node scripts/backends/Hardhat tests
import { Encryptable, FheTypes } from '@cofhe/sdk';                      // Shared types (any runtime)
```

## 1–2. Config + client
```typescript
import { createCofheConfig, createCofheClient } from '@cofhe/sdk/web';
import { chains } from '@cofhe/sdk/chains';

const config = createCofheConfig({
  supportedChains: [chains.sepolia],   // only required field
  // defaultPermitExpiration: 60 * 60 * 24 * 30,  // optional (seconds)
  // useWorkers: true,                            // optional: ZK proving in a Web Worker
});
const cofheClient = createCofheClient(config);
cofheClient.connected;  // false
```

## 3. Connect (viem)
The SDK needs a viem `PublicClient` (read) and `WalletClient` (sign/send):
```typescript
import { createPublicClient, createWalletClient, http } from 'viem';
import { sepolia } from 'viem/chains';

const publicClient = createPublicClient({ chain: sepolia, transport: http() });
const walletClient = createWalletClient({ chain: sepolia, transport: http() });

await cofheClient.connect(publicClient, walletClient);
cofheClient.connected; // true
```

### Adapters (Ethers / wagmi → viem shape)
```typescript
import { Ethers6Adapter, Ethers5Adapter, WagmiAdapter } from '@cofhe/sdk/adapters';
// e.g. Ethers v6:
const { publicClient, walletClient } = await Ethers6Adapter(provider, signer);
await cofheClient.connect(publicClient, walletClient);
```

## 4. Manage the connection
- **Reconnect:** calling `connect` again with the *same* clients is a no-op; with *new* clients it replaces connection state.
- **Switch account:** call `connect()` again with an updated `walletClient`; `cofheClient.connection.account` reflects the active address.
- **Disconnect:** `cofheClient.disconnect()` clears in-memory connection state (clients/account/chainId). It does **not** delete persisted permits or stored FHE keys.

## Common pitfalls
- Importing from the wrong entrypoint (`/web` vs `/node`) for your runtime.
- Operating before `connect(...)` → throws `NotConnected`.
- Permits and encrypted inputs are scoped to `chainId + account`; switching wallet/network requires reconnecting (and selecting the right permit).

## Source docs
- [`client-sdk/introduction/installation.mdx`](../fhenix-docs/client-sdk/introduction/installation.mdx)
- [`client-sdk/guides/client-setup.mdx`](../fhenix-docs/client-sdk/guides/client-setup.mdx)
- [`client-sdk/introduction/overview.mdx`](../fhenix-docs/client-sdk/introduction/overview.mdx) · [`mental-model.mdx`](../fhenix-docs/client-sdk/introduction/mental-model.mdx)

## AI Agent Prompt
> "Set up `@cofhe/sdk` for a {React|Node} project on Sepolia: install pinned versions, create config + client from the correct entrypoint, and connect using {viem|Ethers v6|wagmi}, including an account-switch path."
