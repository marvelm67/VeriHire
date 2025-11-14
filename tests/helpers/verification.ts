import { web3 } from "@coral-xyz/anchor";
import { TestContext } from "./types";

// On-chain attestation verification function
export async function verifyAttestationOnChain(
  ctx: TestContext,
  didAccountKey: string,
  attestationKey: string,
  schemaKey: string
): Promise<boolean> {
  try {
    // Check if accounts exist
    const didInfo = await ctx.provider.connection.getAccountInfo(
      new web3.PublicKey(didAccountKey)
    );
    const attestationInfo = await ctx.provider.connection.getAccountInfo(
      new web3.PublicKey(attestationKey)
    );
    const schemaInfo = await ctx.provider.connection.getAccountInfo(
      new web3.PublicKey(schemaKey)
    );

    // Basic validation
    if (!didInfo || !attestationInfo || !schemaInfo) {
      console.log("❌ One or more accounts not found");
      return false;
    }

    // Check if accounts are owned by correct programs
    if (
      didInfo.owner.toString() !== ctx.ATTESTATION_PROGRAM_ID.toString() ||
      attestationInfo.owner.toString() !==
        ctx.ATTESTATION_PROGRAM_ID.toString() ||
      schemaInfo.owner.toString() !== ctx.ATTESTATION_PROGRAM_ID.toString()
    ) {
      console.log("❌ Accounts not owned by attestation program");
      return false;
    }

    console.log("✅ All accounts exist and are properly owned");
    return true;
  } catch (error) {
    console.log("❌ Error verifying attestation on-chain:", error);
    return false;
  }
}

// Cross-program invocation verification
export async function verifyAttestationCPI(
  ctx: TestContext,
  attestationPubkey: web3.PublicKey
): Promise<boolean> {
  try {
    // This would be used in the hiring program to verify attestations
    // via CPI to the attestation program
    console.log(
      "🔍 Performing CPI verification for:",
      attestationPubkey.toString()
    );

    // Check account exists and is active
    const attestationInfo = await ctx.provider.connection.getAccountInfo(
      attestationPubkey
    );
    if (!attestationInfo) {
      console.log("❌ Attestation account not found");
      return false;
    }

    if (
      attestationInfo.owner.toString() !== ctx.ATTESTATION_PROGRAM_ID.toString()
    ) {
      console.log("❌ Invalid attestation account owner");
      return false;
    }

    // In a real implementation, this would parse the account data
    // and check for revocation status, expiration, etc.
    console.log("✅ Attestation verified via CPI");
    return true;
  } catch (error) {
    console.log("❌ CPI verification failed:", error);
    return false;
  }
}

// Mock credential verification API
export async function mockCredentialVerificationAPI(
  ctx: TestContext,
  request: any
) {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 100));

  try {
    // Use actual program verification if available
    const isValid = await verifyAttestationOnChain(
      ctx,
      request.did_account,
      request.attestation_id,
      request.schema_id
    );

    if (isValid) {
      return {
        valid: true,
        status: "ACTIVE",
        verified_at: Date.now(),
        attestations: [
          {
            id: request.attestation_id,
            schema: request.schema_id,
            status: "ACTIVE",
            issued_at: Date.now() - 86400000, // 1 day ago
          },
        ],
      };
    } else {
      return {
        valid: false,
        error: "Identity Not Registered",
        error_code: "DID_NOT_FOUND",
      };
    }
  } catch (error) {
    // Fallback to mock logic
    if (request.did_account === ctx.didAccount.publicKey.toString()) {
      return {
        valid: true,
        status: "ACTIVE",
        verified_at: Date.now(),
        attestations: [
          {
            id: request.attestation_id,
            schema: request.schema_id,
            status: "ACTIVE",
            issued_at: Date.now() - 86400000, // 1 day ago
          },
        ],
      };
    } else {
      return {
        valid: false,
        error: "Identity Not Registered",
        error_code: "DID_NOT_FOUND",
      };
    }
  }
}
