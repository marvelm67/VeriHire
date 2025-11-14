import * as anchor from "@project-serum/anchor";
import { Program } from "@project-serum/anchor";
import { VeriAttestationProgram } from "../target/types/veri_attestation_program";
import { VeriHiringProgram } from "../target/types/veri_hiring_program";
import { expect } from "chai";
import { Keypair, SystemProgram, LAMPORTS_PER_SOL } from "@solana/web3.js";

describe("VeriHire SAS Integration", () => {
  // Configure the client to use the local cluster.
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const attestationProgram = anchor.workspace
    .VeriAttestationProgram as Program<VeriAttestationProgram>;
  const hiringProgram = anchor.workspace
    .VeriHiringProgram as Program<VeriHiringProgram>;

  // Test accounts
  let issuer: Keypair;
  let student: Keypair;
  let firm: Keypair;
  let schemaAccount: anchor.web3.PublicKey;
  let didAccount: anchor.web3.PublicKey;
  let attestationAccount: anchor.web3.PublicKey;
  let jobListingAccount: anchor.web3.PublicKey;

  before(async () => {
    // Generate test keypairs
    issuer = Keypair.generate();
    student = Keypair.generate();
    firm = Keypair.generate();

    // Fund accounts
    await provider.connection.requestAirdrop(
      issuer.publicKey,
      2 * LAMPORTS_PER_SOL
    );
    await provider.connection.requestAirdrop(
      student.publicKey,
      2 * LAMPORTS_PER_SOL
    );
    await provider.connection.requestAirdrop(
      firm.publicKey,
      2 * LAMPORTS_PER_SOL
    );

    // Wait for airdrops to confirm
    await new Promise((resolve) => setTimeout(resolve, 1000));
  });

  describe("Attestation Program", () => {
    it("Create DID Account", async () => {
      const [did_account] = anchor.web3.PublicKey.findProgramAddressSync(
        [Buffer.from("did_account"), student.publicKey.toBuffer()],
        attestationProgram.programId
      );
      didAccount = did_account;

      const tx = await attestationProgram.methods
        .createDidAccount("did:web:verihire.com:users:student1")
        .accounts({
          didAccount: didAccount,
          authority: student.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([student])
        .rpc();

      console.log("DID Account created:", tx);

      const didAccountData = await attestationProgram.account.didAccount.fetch(
        didAccount
      );
      expect(didAccountData.authority.toString()).to.equal(
        student.publicKey.toString()
      );
      expect(didAccountData.did).to.equal(
        "did:web:verihire.com:users:student1"
      );
    });

    it("Define Attestation Schema", async () => {
      const schemaName = "Rust Bootcamp Certificate";
      const [schema] = anchor.web3.PublicKey.findProgramAddressSync(
        [Buffer.from("attestation_schema"), Buffer.from(schemaName)],
        attestationProgram.programId
      );
      schemaAccount = schema;

      const tx = await attestationProgram.methods
        .defineAttestationSchema(
          schemaName,
          "Certificate of completion for Rust programming bootcamp",
          JSON.stringify({
            type: "object",
            properties: {
              courseName: { type: "string" },
              completionDate: { type: "string" },
              grade: { type: "string" },
              skills: { type: "array", items: { type: "string" } },
            },
            required: ["courseName", "completionDate", "grade"],
          }),
          true // revocable
        )
        .accounts({
          schema: schemaAccount,
          authority: issuer.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([issuer])
        .rpc();

      console.log("Schema created:", tx);

      const schemaData =
        await attestationProgram.account.attestationSchema.fetch(schemaAccount);
      expect(schemaData.name).to.equal(schemaName);
      expect(schemaData.authority.toString()).to.equal(
        issuer.publicKey.toString()
      );
      expect(schemaData.revocable).to.be.true;
    });

    it("Issue Attestation", async () => {
      const currentTime = Math.floor(Date.now() / 1000);
      const [attestation] = anchor.web3.PublicKey.findProgramAddressSync(
        [
          Buffer.from("attestation"),
          schemaAccount.toBuffer(),
          student.publicKey.toBuffer(),
          new anchor.BN(currentTime).toArrayLike(Buffer, "le", 8),
        ],
        attestationProgram.programId
      );
      attestationAccount = attestation;

      // Create content hash (in real implementation, this would be a hash of actual credential data)
      const contentHash = Array(32)
        .fill(0)
        .map((_, i) => i);

      const tx = await attestationProgram.methods
        .issueAttestation(
          contentHash,
          new anchor.BN(currentTime + 365 * 24 * 60 * 60), // Expires in 1 year
          null // No reference attestation
        )
        .accounts({
          attestation: attestationAccount,
          schema: schemaAccount,
          recipientDid: didAccount,
          recipient: student.publicKey,
          issuer: issuer.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([issuer])
        .rpc();

      console.log("Attestation issued:", tx);

      const attestationData =
        await attestationProgram.account.attestationAccount.fetch(
          attestationAccount
        );
      expect(attestationData.issuer.toString()).to.equal(
        issuer.publicKey.toString()
      );
      expect(attestationData.recipient.toString()).to.equal(
        student.publicKey.toString()
      );
      expect(attestationData.schema.toString()).to.equal(
        schemaAccount.toString()
      );
      expect(attestationData.revoked).to.be.false;
    });

    it("Store External Profile Hash", async () => {
      const profileHash = Array(32)
        .fill(0)
        .map((_, i) => i + 100);
      const signature = [1, 2, 3, 4, 5]; // Mock signature

      const tx = await attestationProgram.methods
        .storeExternalProfileHash(
          "https://github.com/student1",
          profileHash,
          signature
        )
        .accounts({
          didAccount: didAccount,
          authority: student.publicKey,
        })
        .signers([student])
        .rpc();

      console.log("External profile stored:", tx);

      const didAccountData = await attestationProgram.account.didAccount.fetch(
        didAccount
      );
      expect(didAccountData.profileUrl).to.equal("https://github.com/student1");
      expect(didAccountData.profileVerified).to.be.true;
    });
  });

  describe("Hiring Program", () => {
    it("Create Job Listing", async () => {
      const jobTitle = "Senior Rust Developer";
      const [jobListing] = anchor.web3.PublicKey.findProgramAddressSync(
        [
          Buffer.from("job_listing"),
          firm.publicKey.toBuffer(),
          Buffer.from(jobTitle),
        ],
        hiringProgram.programId
      );
      jobListingAccount = jobListing;

      const tx = await hiringProgram.methods
        .createJobListing(
          jobTitle,
          "We are looking for an experienced Rust developer to join our DeFi team. Must have completed formal Rust training.",
          [schemaAccount], // Required attestations
          { min: new anchor.BN(100000), max: new anchor.BN(150000) }, // Salary range
          "Remote",
          { fullTime: {} } // JobType enum
        )
        .accounts({
          jobListing: jobListingAccount,
          firm: firm.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .signers([firm])
        .rpc();

      console.log("Job listing created:", tx);

      const jobData = await hiringProgram.account.jobListingAccount.fetch(
        jobListingAccount
      );
      expect(jobData.title).to.equal(jobTitle);
      expect(jobData.firm.toString()).to.equal(firm.publicKey.toString());
      expect(jobData.isActive).to.be.true;
      expect(jobData.requiredAttestations.length).to.equal(1);
    });

    it("Application Gate - Student applies with valid attestation", async () => {
      const [application] = anchor.web3.PublicKey.findProgramAddressSync(
        [
          Buffer.from("application"),
          jobListingAccount.toBuffer(),
          student.publicKey.toBuffer(),
        ],
        hiringProgram.programId
      );

      const tx = await hiringProgram.methods
        .applicationGate(
          "I am excited to apply for this position. I have recently completed a Rust bootcamp and am passionate about DeFi development."
        )
        .accounts({
          application: application,
          jobListing: jobListingAccount,
          applicantDid: didAccount,
          applicant: student.publicKey,
          systemProgram: SystemProgram.programId,
          attestationProgram: attestationProgram.programId,
        })
        .remainingAccounts([
          {
            pubkey: attestationAccount,
            isSigner: false,
            isWritable: false,
          },
        ])
        .signers([student])
        .rpc();

      console.log("Application submitted:", tx);

      const applicationData =
        await hiringProgram.account.applicationStatusAccount.fetch(application);
      expect(applicationData.applicant.toString()).to.equal(
        student.publicKey.toString()
      );
      expect(applicationData.jobListing.toString()).to.equal(
        jobListingAccount.toString()
      );
      expect(applicationData.status).to.deep.equal({ submitted: {} });

      // Check that job listing application count increased
      const jobData = await hiringProgram.account.jobListingAccount.fetch(
        jobListingAccount
      );
      expect(jobData.applicationCount).to.equal(1);
    });

    it("Modify Application Status", async () => {
      const [application] = anchor.web3.PublicKey.findProgramAddressSync(
        [
          Buffer.from("application"),
          jobListingAccount.toBuffer(),
          student.publicKey.toBuffer(),
        ],
        hiringProgram.programId
      );

      const tx = await hiringProgram.methods
        .modifyApplicationStatus(
          { interview: {} }, // New status
          "Great application! We'd like to schedule an interview."
        )
        .accounts({
          application: application,
          jobListing: jobListingAccount,
          firm: firm.publicKey,
        })
        .signers([firm])
        .rpc();

      console.log("Application status updated:", tx);

      const applicationData =
        await hiringProgram.account.applicationStatusAccount.fetch(application);
      expect(applicationData.status).to.deep.equal({ interview: {} });
      expect(applicationData.feedback).to.equal(
        "Great application! We'd like to schedule an interview."
      );
    });

    it("Update Job Listing", async () => {
      const tx = await hiringProgram.methods
        .updateJobListing(
          null, // Don't change title
          "Updated: We are looking for an experienced Rust developer to join our DeFi team. Must have completed formal Rust training and have 2+ years experience.",
          null // Don't change active status
        )
        .accounts({
          jobListing: jobListingAccount,
          firm: firm.publicKey,
        })
        .signers([firm])
        .rpc();

      console.log("Job listing updated:", tx);

      const jobData = await hiringProgram.account.jobListingAccount.fetch(
        jobListingAccount
      );
      expect(jobData.description).to.include("Updated:");
      expect(jobData.description).to.include("2+ years experience");
    });

    it("Close Job Listing", async () => {
      const tx = await hiringProgram.methods
        .closeJobListing()
        .accounts({
          jobListing: jobListingAccount,
          firm: firm.publicKey,
        })
        .signers([firm])
        .rpc();

      console.log("Job listing closed:", tx);

      const jobData = await hiringProgram.account.jobListingAccount.fetch(
        jobListingAccount
      );
      expect(jobData.isActive).to.be.false;
    });
  });

  describe("Attestation Revocation", () => {
    it("Revoke Attestation", async () => {
      const tx = await attestationProgram.methods
        .revokeAttestation()
        .accounts({
          attestation: attestationAccount,
          schema: schemaAccount,
          issuer: issuer.publicKey,
        })
        .signers([issuer])
        .rpc();

      console.log("Attestation revoked:", tx);

      const attestationData =
        await attestationProgram.account.attestationAccount.fetch(
          attestationAccount
        );
      expect(attestationData.revoked).to.be.true;
    });
  });
});
