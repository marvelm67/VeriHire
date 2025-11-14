use anchor_lang::prelude::*;
use crate::instructions::*;
use crate::error::AttestationError;
use sha2::{Sha256, Digest};

pub fn define_attestation_schema(
    ctx: Context<DefineAttestationSchema>,
    name: String,
    description: String,
    schema: String,
    revocable: bool,
) -> Result<()> {
    let schema_account = &mut ctx.accounts.schema;
    let clock = Clock::get()?;
    
    schema_account.authority = ctx.accounts.authority.key();
    schema_account.revocable = revocable;
    schema_account.name = name;
    schema_account.description = description;
    schema_account.schema = schema;
    schema_account.created_at = clock.unix_timestamp;
    schema_account.bump = ctx.bumps.schema;
    
    msg!(
        "Attestation schema created: {} by authority: {}",
        schema_account.name,
        schema_account.authority
    );
    
    Ok(())
}

pub fn issue_attestation(
    ctx: Context<IssueAttestation>,
    content_hash: [u8; 32],
    expiration_time: Option<i64>,
    ref_attestation: Option<Pubkey>,
) -> Result<()> {
    let attestation = &mut ctx.accounts.attestation;
    let schema = &ctx.accounts.schema;
    let clock = Clock::get()?;
    
    // Verify schema exists and is valid
    require!(schema.authority != Pubkey::default(), AttestationError::InvalidSchema);
    
    // Check expiration time if provided
    if let Some(exp_time) = expiration_time {
        require!(exp_time > clock.unix_timestamp, AttestationError::InvalidExpirationTime);
    }
    
    // Create unique attestation ID using hash of key components
    let mut hasher = Sha256::new();
    hasher.update(schema.key().as_ref());
    hasher.update(ctx.accounts.recipient.key().as_ref());
    hasher.update(&clock.unix_timestamp.to_le_bytes());
    hasher.update(ctx.accounts.issuer.key().as_ref());
    let uid_hash = hasher.finalize();
    let mut uid = [0u8; 32];
    uid.copy_from_slice(&uid_hash[..32]);
    
    attestation.uid = uid;
    attestation.schema = schema.key();
    attestation.issuer = ctx.accounts.issuer.key();
    attestation.recipient = ctx.accounts.recipient.key();
    attestation.content_hash = content_hash;
    attestation.time = clock.unix_timestamp;
    attestation.expiration_time = expiration_time.unwrap_or(0);
    attestation.revocable = schema.revocable;
    attestation.ref_attestation = ref_attestation;
    attestation.revoked = false;
    attestation.bump = ctx.bumps.attestation;
    
    msg!(
        "Attestation issued: UID {:?} for recipient: {} by issuer: {}",
        uid,
        attestation.recipient,
        attestation.issuer
    );
    
    Ok(())
}

pub fn revoke_attestation(ctx: Context<RevokeAttestation>) -> Result<()> {
    let attestation = &mut ctx.accounts.attestation;
    let clock = Clock::get()?;
    
    // Check if already revoked
    require!(!attestation.revoked, AttestationError::AttestationAlreadyRevoked);
    
    // Check if attestation has expired
    if attestation.expiration_time > 0 {
        require!(
            clock.unix_timestamp < attestation.expiration_time,
            AttestationError::AttestationExpired
        );
    }
    
    attestation.revoked = true;
    
    msg!(
        "Attestation revoked: UID {:?} by issuer: {}",
        attestation.uid,
        attestation.issuer
    );
    
    Ok(())
}

pub fn create_did_account(
    ctx: Context<CreateDIDAccount>,
    did: String,
) -> Result<()> {
    let did_account = &mut ctx.accounts.did_account;
    let clock = Clock::get()?;
    
    // Validate DID format (basic validation)
    require!(!did.is_empty(), AttestationError::InvalidDID);
    require!(did.len() <= 200, AttestationError::DIDTooLong);
    
    did_account.authority = ctx.accounts.authority.key();
    did_account.did = did.clone();
    did_account.created_at = clock.unix_timestamp;
    did_account.profile_url = String::new();
    did_account.profile_hash = [0u8; 32];
    did_account.profile_verified = false;
    did_account.bump = ctx.bumps.did_account;
    
    msg!(
        "DID account created: {} for authority: {}",
        did,
        did_account.authority
    );
    
    Ok(())
}

pub fn store_external_profile_hash(
    ctx: Context<StoreExternalProfileHash>,
    profile_url: String,
    profile_hash: [u8; 32],
    signature: Vec<u8>,
) -> Result<()> {
    let did_account = &mut ctx.accounts.did_account;
    
    // Validate profile URL
    require!(!profile_url.is_empty(), AttestationError::InvalidProfileURL);
    require!(profile_url.len() <= 200, AttestationError::ProfileURLTooLong);
    
    // TODO: Implement signature verification for profile ownership
    // This would involve verifying that the signature was created by the
    // owner of the external profile (e.g., GitHub, LinkedIn)
    
    // For now, we'll store the provided data
    // In production, you'd want to verify the signature against known
    // public keys or certificates from the external service
    require!(!signature.is_empty(), AttestationError::InvalidSignature);
    
    did_account.profile_url = profile_url.clone();
    did_account.profile_hash = profile_hash;
    did_account.profile_verified = true; // Would be set based on signature verification
    
    msg!(
        "External profile stored: {} with hash {:?} for DID: {}",
        profile_url,
        profile_hash,
        did_account.did
    );
    
    Ok(())
}
