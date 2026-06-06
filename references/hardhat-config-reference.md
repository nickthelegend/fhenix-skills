# Fhenix Hardhat Config Reference

A complete `hardhat.config.ts` reference for Fhenix CoFHE integration:

```typescript
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "@fhenixprotocol/cofhe-hardhat-plugin";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.25",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    localfhenix: {
      url: "http://localhost:8545",
      chainId: 50312 // default Fhenix local devnet chainId
    },
    "fhenix-sepolia": {
      url: "https://api.sepolia.fhenix.zone",
      chainId: 42069 // example chainId
    }
  }
};

export default config;
```
