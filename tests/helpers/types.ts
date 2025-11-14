import * as anchor from "@coral-xyz/anchor";
import { web3 } from "@coral-xyz/anchor";

const { BN } = anchor;

// Manual type definitions for our programs
export interface AttestationProgram {
  defineAttestationSchema(
    name: string,
    description: string,
    schema: string,
    isActive: boolean
  ): Promise<string>;

  createDidAccount(publicKey: web3.PublicKey): Promise<string>;

  issueAttestation(
    contentHash: number[],
    expiration: typeof BN | null,
    referenceAttestation: web3.PublicKey | null
  ): Promise<string>;

  revokeAttestation(): Promise<string>;

  verifyAttestation(): Promise<boolean>;
}

export interface HiringProgram {
  createJobListing(
    title: string,
    description: string,
    requiredAttestations: web3.PublicKey[],
    salaryRange: (typeof BN)[],
    location: string,
    jobType: any
  ): Promise<string>;

  applicationGate(coverLetter: string): Promise<string>;

  modifyApplicationStatus(newStatus: any): Promise<string>;
}

export interface TestContext {
  provider: anchor.AnchorProvider;
  authority: anchor.web3.PublicKey;
  attestationProgram: anchor.Program;
  hiringProgram: anchor.Program;
  talentKeypair: web3.Keypair;
  issuerKeypair: web3.Keypair;
  firmKeypair: web3.Keypair;
  didAccount: web3.Keypair;
  schemaAccount: web3.Keypair;
  attestationAccount: web3.Keypair;
  jobListingAccount: web3.Keypair;
  applicationAccount: web3.Keypair;
  ATTESTATION_PROGRAM_ID: anchor.web3.PublicKey;
  HIRING_PROGRAM_ID: anchor.web3.PublicKey;
}
