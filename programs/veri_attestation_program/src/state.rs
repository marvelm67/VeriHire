use anchor_lang::prelude::*;

/// Attestation Schema Account - defines the structure for different types of credentials
#[account]
pub struct AttestationSchema {
    /// The authority who created this schema
    pub authority: Pubkey,
    /// Name of the schema (e.g., "Rust Bootcamp Certificate")
    pub name: String,
    /// Description of what this schema represents
    pub description: String,
    /// JSON schema defining the structure of attestation data
    pub schema: String,
    /// Whether attestations of this schema can be revoked
    pub revocable: bool,
    /// Timestamp when this schema was created
    pub created_at: i64,
    /// Bump seed for PDA
    pub bump: u8,
}

impl AttestationSchema {
    pub const LEN: usize = 8 + // discriminator
        32 + // authority
        4 + 100 + // name (String)
        4 + 500 + // description (String)
        4 + 1000 + // schema (String)
        1 + // revocable (bool)
        8 + // created_at
        1; // bump
}

/// Individual Attestation Account - represents a specific credential issued to someone
#[account]
pub struct AttestationAccount {
    /// Unique identifier for this attestation (generated hash)
    pub uid: [u8; 32],
    /// Reference to the schema this attestation follows
    pub schema: Pubkey,
    /// The authority who issued this attestation
    pub issuer: Pubkey,
    /// The recipient of this attestation
    pub recipient: Pubkey,
    /// Hash of the attestation content/data
    pub content_hash: [u8; 32],
    /// Timestamp when this attestation was issued
    pub time: i64,
    /// Expiration time (0 means no expiration)
    pub expiration_time: i64,
    /// Whether this attestation can be revoked
    pub revocable: bool,
    /// Reference to another attestation (if this builds on another)
    pub ref_attestation: Option<Pubkey>,
    /// Whether this attestation has been revoked
    pub revoked: bool,
    /// Bump seed for PDA
    pub bump: u8,
}

impl AttestationAccount {
    pub const LEN: usize = 8 + // discriminator
        32 + // uid
        32 + // schema
        32 + // issuer
        32 + // recipient
        32 + // content_hash
        8 + // time
        8 + // expiration_time
        1 + // revocable
        1 + 32 + // ref_attestation (Option<Pubkey>)
        1 + // revoked
        1; // bump

    /// Check if this attestation is currently valid
    pub fn is_valid(&self, current_time: i64) -> bool {
        !self.revoked && 
        (self.expiration_time == 0 || current_time < self.expiration_time)
    }
}

/// DID Account - Decentralized Identity for linking external profiles
#[account]
pub struct DIDAccount {
    /// The authority/owner of this DID
    pub authority: Pubkey,
    /// The DID string (e.g., "did:web:example.com:users:alice")
    pub did: String,
    /// Timestamp when this DID was created
    pub created_at: i64,
    /// External profile URL (e.g., GitHub profile)
    pub profile_url: String,
    /// Hash of the external profile content
    pub profile_hash: [u8; 32],
    /// Whether the external profile has been cryptographically verified
    pub profile_verified: bool,
    /// Bump seed for PDA
    pub bump: u8,
}

impl DIDAccount {
    pub const LEN: usize = 8 + // discriminator
        32 + // authority
        4 + 200 + // did (String)
        8 + // created_at
        4 + 200 + // profile_url (String)
        32 + // profile_hash
        1 + // profile_verified
        1; // bump
}

/// Helper struct for storing multiple attestations efficiently
#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct AttestationReference {
    pub attestation_id: Pubkey,
    pub schema_id: Pubkey,
    pub valid_until: i64,
}
