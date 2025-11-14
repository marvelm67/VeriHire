use anchor_lang::prelude::*;

declare_id!("BsnKMCsQGQC3jyUaMJEsJW3mMtisvHHmhZ9pSf8Amhh");

pub mod error;
pub mod instructions;
pub mod processor;
pub mod state;

pub use state::*;

use instructions::*;

#[program]
pub mod veri_attestation_program {
    use super::*;

    /// Define a new attestation schema
    pub fn define_attestation_schema(
        ctx: Context<DefineAttestationSchema>,
        name: String,
        description: String,
        schema: String,
        revocable: bool,
    ) -> Result<()> {
        processor::define_attestation_schema(ctx, name, description, schema, revocable)
    }

    /// Issue a new attestation based on a schema
    pub fn issue_attestation(
        ctx: Context<IssueAttestation>,
        content_hash: [u8; 32],
        expiration_time: Option<i64>,
        ref_attestation: Option<Pubkey>,
    ) -> Result<()> {
        processor::issue_attestation(ctx, content_hash, expiration_time, ref_attestation)
    }

    /// Revoke an existing attestation
    pub fn revoke_attestation(ctx: Context<RevokeAttestation>) -> Result<()> {
        processor::revoke_attestation(ctx)
    }

    /// Create a DID account for a user
    pub fn create_did_account(ctx: Context<CreateDIDAccount>, did: String) -> Result<()> {
        processor::create_did_account(ctx, did)
    }

    /// Store external profile hash in DID account
    pub fn store_external_profile_hash(
        ctx: Context<StoreExternalProfileHash>,
        profile_url: String,
        profile_hash: [u8; 32],
        signature: Vec<u8>,
    ) -> Result<()> {
        processor::store_external_profile_hash(ctx, profile_url, profile_hash, signature)
    }
}
