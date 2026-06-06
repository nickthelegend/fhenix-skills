# Fhenix CoFHE Elite Cheat Sheet (v1.0)

The ultimate quick-reference guide for Fhenix CoFHE architects.

## 1. Supported FHE Types

| FHE Type | Input Type | Bit Size | Usage |
| :--- | :--- | :--- | :--- |
| `ebool` | `InEbool` | 8 | Boolean Logic |
| `euint8` | `InEuint8` | 8 | 8-bit Math |
| `euint16` | `InEuint16` | 16 | 16-bit Math |
| `euint32` | `InEuint32` | 32 | 32-bit Math |
| `euint64` | `InEuint64` | 64 | 64-bit Math |
| `euint128` | `InEuint128` | 128 | 128-bit Math |
| `eaddress` | `InEaddress` | 160 | Addresses |

## 2. On-Chain Access Control (ACL)
- **Persistent to contract**: `FHE.allowThis(handle)`
- **Persistent to sender**: `FHE.allowSender(handle)`
- **Persistent to address**: `FHE.allow(handle, userAddress)`
- **Temporary for current tx**: `FHE.allowTransient(handle, contractAddress)`
- **Public decryption**: `FHE.allowPublic(handle)`
- **Check permission**: `FHE.isAllowed(handle, address)`
- **Check public eligibility**: `FHE.isPubliclyAllowed(handle)`

## 3. Decryption Functions
- **Verify & Store**: `FHE.publishDecryptResult(handle, result, signature)`
- **Verify Only (Revert if bad)**: `FHE.verifyDecryptResult(handle, result, signature)`
- **Verify Only (Return false if bad)**: `FHE.verifyDecryptResultSafe(handle, result, signature)`
- **Fetch Stored**: `FHE.getDecryptResult(handle)`
- **Fetch Stored Safe**: `(uint256 val, bool ready) = FHE.getDecryptResultSafe(handle)`

## 4. Off-Chain SDK Methods
- **Create client**: `const client = await hre.cofhe.createClientWithBatteries(signer)`
- **Encrypt input**: `const [enc] = await client.encryptInputs([Encryptable.uint32(42n)]).execute()`
- **Decrypt for view**: `const val = await client.decryptForView(handle, FheTypes.Uint32).withPermit().execute()`
- **Decrypt for tx**: `const result = await client.decryptForTx(handle).withoutPermit().execute()`

## 5. Security Checklist
- [ ] No `if` blocks or `require` depending on encrypted handles.
- [ ] Overflow is unchecked (wrap-around); ensure limits.
- [ ] Division/Remainder by 0 returns max value of type; protect inputs.
- [ ] Call `FHE.allowThis()` after every state variable update.
