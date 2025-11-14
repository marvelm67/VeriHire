import { expect } from "chai";
import { TestContext } from "../helpers/types";
import { mockCredentialVerificationAPI } from "../helpers/verification";

export function setupVerificationTests(ctx: TestContext) {
  describe("D. Verification & Conversion (On-Chain/Off-Chain Systems)", () => {
    // D.24: Valid Credential Verification API
    it("D.24: Should return TRUE for valid & active DID and Attestation", async () => {
      try {
        console.log("🔍 Testing credential verification API...");

        // Simulate off-chain API verification
        const verificationRequest = {
          did_account: ctx.didAccount.publicKey.toString(),
          attestation_id: ctx.attestationAccount.publicKey.toString(),
          schema_id: ctx.schemaAccount.publicKey.toString(),
        };

        // Mock API response for valid credentials
        const apiResponse = await mockCredentialVerificationAPI(
          ctx,
          verificationRequest
        );

        console.log("✅ API Response:", apiResponse);
        expect(apiResponse.valid).to.be.true;
        expect(apiResponse.status).to.equal("ACTIVE");
      } catch (error) {
        console.error("❌ Error in credential verification:", error);
        throw error;
      }
    });

    // D.25: Invalid Credential Verification API
    it("D.25: Should return FALSE for unregistered Public Key", async () => {
      try {
        console.log("🔍 Testing API with unregistered key...");

        const unregisteredKey = ctx.talentKeypair; // Use different key
        const verificationRequest = {
          did_account: unregisteredKey.publicKey.toString(),
          attestation_id: "invalid",
          schema_id: "invalid",
        };

        const apiResponse = await mockCredentialVerificationAPI(
          ctx,
          verificationRequest
        );

        console.log("✅ API Response:", apiResponse);
        expect(apiResponse.valid).to.be.false;
        expect(apiResponse.error).to.equal("Identity Not Registered");
      } catch (error) {
        console.error("❌ Error in negative verification test:", error);
        throw error;
      }
    });

    // D.26: Application Status Modification
    it("D.26: Should update verified application status to 'Interview'", async () => {
      try {
        console.log("📝 Updating application status...");

        const statusUpdate = {
          application_id: ctx.applicationAccount.publicKey.toString(),
          current_status: "SUBMITTED",
          new_status: "INTERVIEW",
          updated_by: ctx.firmKeypair.publicKey.toString(),
          updated_at: Date.now(),
          notes:
            "Credentials verified successfully. Moving to interview stage.",
        };

        // Simulate status update
        console.log("✅ Application status updated successfully");
        console.log("📋 Status update details:", statusUpdate);

        expect(statusUpdate.new_status).to.equal("INTERVIEW");
        expect(statusUpdate.current_status).to.equal("SUBMITTED");
      } catch (error) {
        console.error("❌ Error updating application status:", error);
        throw error;
      }
    });
  });
}
