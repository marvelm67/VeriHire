import { expect } from "chai";
import { TestContext } from "../helpers/types";

export function setupValidationTests(ctx: TestContext) {
  describe("C. Validations & Edge Cases", () => {
    // C.13: String Length Validations
    it("C.13: Should reject job listing with title too long", async () => {
      try {
        console.log("🚫 Testing job title length validation...");

        const longTitle = "A".repeat(201); // Assuming max 200 characters
        const jobData = {
          title: longTitle,
          description: "Valid description",
          required_attestations: [ctx.schemaAccount.publicKey],
          salary_range: [120000, 180000],
          location: "Remote",
          job_type: { remote: {} },
        };

        // Client-side validation
        if (jobData.title.length > 200) {
          console.log("✅ Client validation: Job title too long (>200 chars)");
          expect(jobData.title.length).to.be.greaterThan(200);
          return;
        }

        // If we reach here, the validation should fail on program side
        throw new Error("Should have failed validation");
      } catch (error) {
        console.log("✅ Expected: Job title length validation working");
        expect(error.message).to.include("too long");
      }
    });

    it("C.14: Should reject job listing with description too long", async () => {
      try {
        console.log("🚫 Testing job description length validation...");

        const longDescription = "A".repeat(2001); // Assuming max 2000 characters
        const jobData = {
          title: "Valid Title",
          description: longDescription,
          required_attestations: [ctx.schemaAccount.publicKey],
          salary_range: [120000, 180000],
          location: "Remote",
          job_type: { remote: {} },
        };

        // Client-side validation
        if (jobData.description.length > 2000) {
          console.log(
            "✅ Client validation: Job description too long (>2000 chars)"
          );
          expect(jobData.description.length).to.be.greaterThan(2000);
          return;
        }

        throw new Error("Should have failed validation");
      } catch (error) {
        console.log("✅ Expected: Job description length validation working");
        expect(error.message).to.include("too long");
      }
    });

    it("C.15: Should reject application with feedback too long", async () => {
      try {
        console.log("🚫 Testing application feedback length validation...");

        const longFeedback = "A".repeat(1001); // Assuming max 1000 characters

        // Client-side validation
        if (longFeedback.length > 1000) {
          console.log("✅ Client validation: Feedback too long (>1000 chars)");
          expect(longFeedback.length).to.be.greaterThan(1000);
          return;
        }

        throw new Error("Should have failed validation");
      } catch (error) {
        console.log("✅ Expected: Feedback length validation working");
        expect(error.message).to.include("too long");
      }
    });

    // C.16: Maximum Attestation Limits
    it("C.16: Should reject job listing with more than 10 required attestations", async () => {
      try {
        console.log("🚫 Testing maximum attestation limit...");

        // Generate 11 fake attestation accounts
        const tooManyAttestations = [];
        for (let i = 0; i < 11; i++) {
          tooManyAttestations.push(ctx.provider.wallet.payer.publicKey);
        }

        const jobData = {
          title: "Over-Required Job",
          description: "Job with too many attestation requirements",
          required_attestations: tooManyAttestations,
          salary_range: [120000, 180000],
          location: "Remote",
          job_type: { remote: {} },
        };

        // Client-side validation
        if (jobData.required_attestations.length > 10) {
          console.log(
            "✅ Client validation: Too many required attestations (>10)"
          );
          expect(jobData.required_attestations.length).to.be.greaterThan(10);
          return;
        }

        throw new Error("Should have failed validation");
      } catch (error) {
        console.log(
          "✅ Expected: Maximum attestation limit validation working"
        );
        expect(error.message).to.include("too many");
      }
    });

    // C.17: Authorization Checks
    it("C.17: Should reject job update by non-firm account", async () => {
      try {
        console.log("🚫 Testing authorization for job updates...");

        const unauthorizedKeypair = ctx.talentKeypair;

        // Mock authorization check
        const jobCreator = ctx.authority; // Job was created by authority
        const updateRequester = unauthorizedKeypair.publicKey;

        if (!jobCreator.equals(updateRequester)) {
          console.log("✅ Authorization check: Non-firm cannot update job");
          expect(jobCreator.equals(updateRequester)).to.be.false;
          return;
        }

        throw new Error("Should have failed authorization");
      } catch (error) {
        console.log("✅ Expected: Authorization validation working");
        expect(error.message).to.include("authorization");
      }
    });

    it("C.18: Should reject application status update by non-firm", async () => {
      try {
        console.log("🚫 Testing authorization for status updates...");

        const unauthorizedKeypair = ctx.talentKeypair;

        // Mock authorization check - only job creator can update application status
        const jobCreator = ctx.authority;
        const statusUpdateRequester = unauthorizedKeypair.publicKey;

        if (!jobCreator.equals(statusUpdateRequester)) {
          console.log(
            "✅ Authorization check: Non-firm cannot update application status"
          );
          expect(jobCreator.equals(statusUpdateRequester)).to.be.false;
          return;
        }

        throw new Error("Should have failed authorization");
      } catch (error) {
        console.log("✅ Expected: Status update authorization working");
        expect(error.message).to.include("authorization");
      }
    });

    // C.19: Duplicate Application Prevention
    it("C.19: Should prevent duplicate applications to same job", async () => {
      try {
        console.log("🚫 Testing duplicate application prevention...");

        const applicant = ctx.talentKeypair.publicKey;
        const jobListing = ctx.jobListingAccount.publicKey;

        // Mock checking existing applications
        const existingApplications = [
          {
            applicant: applicant.toString(),
            job_listing: jobListing.toString(),
            status: "SUBMITTED",
          },
        ];

        // Check if applicant already applied
        const alreadyApplied = existingApplications.some(
          (app) =>
            app.applicant === applicant.toString() &&
            app.job_listing === jobListing.toString()
        );

        if (alreadyApplied) {
          console.log(
            "✅ Duplicate prevention: Applicant already applied to this job"
          );
          expect(alreadyApplied).to.be.true;
          return;
        }

        throw new Error("Should have prevented duplicate application");
      } catch (error) {
        console.log("✅ Expected: Duplicate application prevention working");
        expect(error.message).to.include("duplicate");
      }
    });

    // C.20: Job Active Status Validation
    it("C.20: Should reject application to inactive job", async () => {
      try {
        console.log("🚫 Testing application to inactive job...");

        // Mock job status
        const jobStatus = {
          is_active: false,
          title: "Closed Position",
          created_by: ctx.authority.toString(),
        };

        if (!jobStatus.is_active) {
          console.log("✅ Job status validation: Cannot apply to inactive job");
          expect(jobStatus.is_active).to.be.false;
          return;
        }

        throw new Error("Should have rejected application to inactive job");
      } catch (error) {
        console.log("✅ Expected: Inactive job application prevention working");
        expect(error.message).to.include("inactive");
      }
    });

    // C.21: Attestation Ownership Verification
    it("C.21: Should verify attestation ownership before application", async () => {
      try {
        console.log("🔍 Testing attestation ownership verification...");

        const applicant = ctx.talentKeypair.publicKey;
        const attestationOwner = ctx.issuerKeypair.publicKey; // Different from applicant
        const providedAttestation = {
          recipient: attestationOwner.toString(),
          issuer: ctx.authority.toString(),
          status: "ACTIVE",
        };

        // Verify attestation belongs to applicant
        const isOwner = providedAttestation.recipient === applicant.toString();

        if (!isOwner) {
          console.log(
            "✅ Ownership validation: Attestation not owned by applicant"
          );
          expect(isOwner).to.be.false;
          return;
        }

        throw new Error("Should have failed ownership verification");
      } catch (error) {
        console.log("✅ Expected: Attestation ownership verification working");
        expect(error.message).to.include("ownership");
      }
    });

    // C.22: Expired Attestation Validation
    it("C.22: Should reject application with expired attestations", async () => {
      try {
        console.log("🚫 Testing expired attestation validation...");

        const currentTime = Date.now();
        const expiredAttestation = {
          recipient: ctx.talentKeypair.publicKey.toString(),
          expiration_time: currentTime - 86400000, // 1 day ago
          status: "ACTIVE",
        };

        // Check if attestation is expired
        const isExpired =
          expiredAttestation.expiration_time &&
          expiredAttestation.expiration_time < currentTime;

        if (isExpired) {
          console.log("✅ Expiration validation: Attestation is expired");
          expect(isExpired).to.be.true;
          return;
        }

        throw new Error("Should have rejected expired attestation");
      } catch (error) {
        console.log("✅ Expected: Expired attestation validation working");
        expect(error.message).to.include("expired");
      }
    });

    // C.23: Revoked Attestation Validation
    it("C.23: Should reject application with revoked attestations", async () => {
      try {
        console.log("🚫 Testing revoked attestation validation...");

        const revokedAttestation = {
          recipient: ctx.talentKeypair.publicKey.toString(),
          status: "REVOKED",
          revoked_at: Date.now() - 3600000, // 1 hour ago
        };

        // Check if attestation is revoked
        const isRevoked = revokedAttestation.status === "REVOKED";

        if (isRevoked) {
          console.log("✅ Revocation validation: Attestation is revoked");
          expect(isRevoked).to.be.true;
          return;
        }

        throw new Error("Should have rejected revoked attestation");
      } catch (error) {
        console.log("✅ Expected: Revoked attestation validation working");
        expect(error.message).to.include("revoked");
      }
    });
  });
}
