# Fhenix Client SDK Cheat Sheet Reference

## 1. Client Creation
```typescript
import { createClientWithBatteries } from "@cofhe/sdk";
const client = await createClientWithBatteries(signer);
```

## 2. Input Encryption
```typescript
import { Encryptable } from "@cofhe/sdk";
const [encValue] = await client.encryptInputs([Encryptable.uint64(500n)]).execute();
```

## 3. Permits (Sign & Fetch)
```typescript
const permit = await client.permits.getOrCreateSelfPermit();
```

## 4. Private View Decryptions
```typescript
import { FheTypes } from "@cofhe/sdk";
const decrypted = await client.decryptForView(handle, FheTypes.Uint64).withPermit().execute();
```

## 5. Public Decryptions
```typescript
const decryptResult = await client.decryptForTx(handle).withoutPermit().execute();
// Returns: { ctHash, decryptedValue, signature }
```
