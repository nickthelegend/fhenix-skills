# Fhenix Skills Maintenance Metadata

This file outlines the maintenance schedule and quality standards for the `fhenix-skills` repository.

## 1. Versioning Policy
- **Minor Updates (x.y.z)**: Documentation improvements, dependency bumps, or new reference contracts.
- **Major Updates (X.0.0)**: New skill additions, major API updates of `@fhenixprotocol/cofhe-contracts`, or breaking changes to SDK interfaces.

## 2. Quality Control Checklist
- Every skill folder must have `SKILL.md` and a `references/` directory.
- `SKILL.md` must follow the elite template (frontmatter, Mermaid diagram, smart contract logic, JS/TS integration, pitfalls, checklists, prompts).
- All Solidity code must be valid and target `pragma solidity ^0.8.20` or higher.
