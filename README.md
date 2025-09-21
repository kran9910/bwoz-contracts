# Bret Woods Ounce (BWOZ)

**Crisis-proof savings, backed by gold.**

BWOZ is a gold-backed digital asset that combines the stability of physical gold with the accessibility of blockchain.  
Each token is fully redeemable for 1 troy ounce of vaulted, insured gold.

---

## ✨ Features
- **1 BWOZ = 1 troy ounce of gold** (18 decimals for fractional use)
- **Mint/Burn mechanism** tied to physical vault operations
- **Proof-of-Reserves**: Merkle root + JSON inventory, updated on-chain
- **Role-based security**: Admin, Custodian, Oracle, Pauser
- **Pausable transfers** for crisis control
- **ERC-20 with Permit (EIP-2612)** for gasless approvals

---

## 📂 Repo Layout
```
contracts/   # Solidity contracts + Hardhat setup
test/        # Mocha/Chai test suite
scripts/     # Deployment & role management
oracle/      # Proof-of-Reserves publisher scripts + sample JSON
docs/        # Whitepaper, specs, roadmap
```

---

## 🚀 Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Compile contracts
```bash
npx hardhat compile
```

### 3. Run tests
```bash
npx hardhat test
```

### 4. Deploy to Sepolia (example)
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

### 5. Verify on Etherscan
```bash
npx hardhat verify --network sepolia <DEPLOYED_CONTRACT_ADDRESS> <ADMIN_ADDRESS>
```

---

## 🔒 Security
- Roles separated: only Custodian can mint, only Oracle can update reserves.
- Admin multisig recommended for production.
- Contracts are **audit-ready** but not yet externally audited.
- Use on **testnets only** until official launch.

---

## 📜 License
MIT License — see [LICENSE](LICENSE) for details.

---

## 🌍 Links
- [Etherscan (Sepolia deployment)](https://sepolia.etherscan.io/address/0xa601774841F174cA184C91df240622a04f15feF3)
- [Hardhat Docs](https://hardhat.org/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)

---

## ⚠️ Disclaimer
This project is under active development.  
Do not use in production. This repo and contracts are provided **as-is** without warranties of any kind.
