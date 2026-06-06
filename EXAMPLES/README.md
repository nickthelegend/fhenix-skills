# Working Fhenix CoFHE Examples

This directory contains complete, working DApp codebases that demonstrate Fhenix CoFHE integration.

## Examples Included

1. **[counter-dapp](counter-dapp/)**:
   - Demonstrates the basic Fhenix configuration.
   - Includes state persistence using `FHE.allowThis()`.
   - Shows both permit-based view decryption (`decryptForView`) and transaction decryption (`decryptForTx` + `publishDecryptResult`).

2. **[fherc20-dapp](fherc20-dapp/)**:
   - Demonstrates a custom confidential token utilizing the ERC-7984 standard.
   - Showcases delegated transfers via time-based operators and access control lists.

3. **[auction-dapp](auction-dapp/)**:
   - Illustrates a fully confidential sealed-bid auction DApp.
   - Details placing encrypted bids, evaluating maximums via FHE operations, and revealing results using Threshold signatures.
