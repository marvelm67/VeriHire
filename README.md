# VeriHire - Decentralized Hiring Platform

Solana-based hiring platform with unforgeable credentials and automated screening using Solana Attestation Service (SAS).

## 🎯 What it does

- **Issue tamper-proof credentials** on Solana blockchain
- **Automatically screen job applicants** based on verified credentials
- **Prevent unqualified applications** with smart contract gating
- **Track hiring metrics** for better decision making

## 🏗️ Architecture

Two connected Solana programs:

### `veri_attestation_program`

Issues and manages credentials (`27FRxdWsbNNQoQdZC9KQp89AsUqkXLguu1wsfxZFuUfQ`)

- Create credential schemas (e.g., "Rust Bootcamp Certificate")
- Issue immutable credentials with crypto proofs
- Revoke credentials when needed
- Manage user digital identity (DID)

### `veri_hiring_program`

Handles job marketplace with automated screening (`73yC4PGM2tKCCLUxAkBQggsFae7SVaFeqhHNA67VVtHe`)

- Post jobs with credential requirements
- Auto-verify applicant credentials before allowing applications
- Track application status (submitted → interview → hired)
- Update job listings

## 🚀 Quick Start

### Prerequisites

- Node.js 16+, Rust 1.70+, Solana CLI, Anchor 0.30+

### Setup

```bash
git clone <repo>
cd verihire
npm install
anchor build
```

### Test

```bash
npm run test:full    # 23 comprehensive tests
npm test             # 14 quick tests
```

### Deploy

```bash
anchor deploy
```

### Deployed Program IDs

- **Attestation Program**: `27FRxdWsbNNQoQdZC9KQp89AsUqkXLguu1wsfxZFuUfQ`
- **Hiring Program**: `73yC4PGM2tKCCLUxAkBQggsFae7SVaFeqhHNA67VVtHe`

## 💡 Usage Examples

### Issue a credential

```typescript
// Bootcamp issues certificate to student
await attestationProgram.methods
  .issueAttestation(credentialHash, null, null)
  .accounts({ attestation, schema, recipientDid, issuer })
  .rpc();
```

### Create gated job

```typescript
// Company posts job requiring specific credentials
await hiringProgram.methods
  .createJobListing(
    "Senior Rust Developer",
    "Job description...",
    [rustCertSchemaId], // Required credentials
    [100000, 150000], // Salary range
    "Remote"
  )
  .rpc();
```

### Apply to job (auto-screened)

```typescript
// Student applies - credentials verified automatically
await hiringProgram.methods
  .applicationGate("Cover letter...")
  .accounts({ application, jobListing, applicant })
  .remainingAccounts([{ pubkey: attestationAccount }])
  .rpc();
```

## 📊 Key Features

- **🔐 Unforgeable**: Credentials stored immutably on blockchain
- **⚡ Automated**: Smart contracts verify credentials instantly
- **🛡️ Secure**: SHA-256 hashing prevents tampering
- **📈 Analytics**: Track hiring conversion rates
- **🆔 Identity**: Decentralized identity (DID) system
- **🔄 Flexible**: Revocation and expiration support

## 📁 Structure

```
programs/
├── veri_attestation_program/   # Credential management
└── veri_hiring_program/        # Job marketplace
tests/
├── comprehensive.test.ts       # 23 production tests
└── modular.test.ts            # 14 dev tests
```

## 🧪 Testing

All edge cases covered:

- String length limits
- Authorization checks
- Duplicate prevention
- Credential ownership verification
- Revocation handling

## 🗺️ Roadmap

- [ ] Zero-knowledge proofs for privacy
- [ ] Cross-chain credential bridging
- [ ] AI-powered skills matching
- [ ] Enterprise API integrations

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🆘 Support

- Issues: GitHub Issues
- Discord: [Community](#)
- Email: support@verihire.com

---

_Built with ❤️ on Solana_
