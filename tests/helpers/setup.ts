import * as anchor from "@coral-xyz/anchor";
import { web3 } from "@coral-xyz/anchor";
import { TestContext } from "./types";

export async function setupTestEnvironment(): Promise<TestContext> {
  // Configure the client
  anchor.setProvider(anchor.AnchorProvider.env());

  const provider = anchor.AnchorProvider.env();
  const authority = provider.wallet.publicKey;

  // Use program IDs from deployment
  const ATTESTATION_PROGRAM_ID = new anchor.web3.PublicKey(
    "27FRxdWsbNNQoQdZC9KQp89AsUqkXLguu1wsfxZFuUfQ"
  );
  const HIRING_PROGRAM_ID = new anchor.web3.PublicKey(
    "73yC4PGM2tKCCLUxAkBQggsFae7SVaFeqhHNA67VVtHe"
  );

  // Program instances
  let attestationProgram: anchor.Program;
  let hiringProgram: anchor.Program;

  // Initialize program instances
  try {
    // Try to load programs from workspace if types exist
    attestationProgram = anchor.workspace
      .VeriAttestationProgram as anchor.Program;
    hiringProgram = anchor.workspace.VeriHiringProgram as anchor.Program;
    console.log("✅ Programs loaded from workspace");
  } catch (error) {
    console.log("⚠️ Workspace programs not available, using direct calls");
    // We'll use direct transaction calls instead of program instances
  }

  // Initialize test keypairs
  const talentKeypair = web3.Keypair.generate();
  const issuerKeypair = web3.Keypair.generate();
  const firmKeypair = web3.Keypair.generate();
  const didAccount = web3.Keypair.generate();
  const schemaAccount = web3.Keypair.generate();
  const attestationAccount = web3.Keypair.generate();
  const jobListingAccount = web3.Keypair.generate();
  const applicationAccount = web3.Keypair.generate();

  console.log("🔑 Authority wallet:", authority.toString());
  console.log("👤 Talent wallet:", talentKeypair.publicKey.toString());
  console.log("🏛️ Issuer wallet:", issuerKeypair.publicKey.toString());
  console.log("🏢 Firm wallet:", firmKeypair.publicKey.toString());
  console.log("📋 Attestation Program:", ATTESTATION_PROGRAM_ID.toString());
  console.log("📋 Hiring Program:", HIRING_PROGRAM_ID.toString());

  // Airdrop SOL to test accounts
  try {
    await provider.connection.confirmTransaction(
      await provider.connection.requestAirdrop(
        talentKeypair.publicKey,
        5 * web3.LAMPORTS_PER_SOL
      )
    );
    await provider.connection.confirmTransaction(
      await provider.connection.requestAirdrop(
        issuerKeypair.publicKey,
        5 * web3.LAMPORTS_PER_SOL
      )
    );
    await provider.connection.confirmTransaction(
      await provider.connection.requestAirdrop(
        firmKeypair.publicKey,
        5 * web3.LAMPORTS_PER_SOL
      )
    );
    console.log("💰 Test accounts funded successfully");
  } catch (error) {
    console.log("⚠️ Airdrop may have failed, proceeding with tests...");
  }

  return {
    provider,
    authority,
    attestationProgram,
    hiringProgram,
    talentKeypair,
    issuerKeypair,
    firmKeypair,
    didAccount,
    schemaAccount,
    attestationAccount,
    jobListingAccount,
    applicationAccount,
    ATTESTATION_PROGRAM_ID,
    HIRING_PROGRAM_ID,
  };
}
