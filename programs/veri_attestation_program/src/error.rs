use anchor_lang::prelude::*;

#[error_code]
pub enum AttestationError {
    #[msg("Invalid attestation schema")]
    InvalidSchema,
    
    #[msg("Attestation is not revocable")]
    AttestationNotRevocable,
    
    #[msg("Attestation has already been revoked")]
    AttestationAlreadyRevoked,
    
    #[msg("Attestation has expired")]
    AttestationExpired,
    
    #[msg("Invalid expiration time")]
    InvalidExpirationTime,
    
    #[msg("Invalid DID format")]
    InvalidDID,
    
    #[msg("DID string is too long")]
    DIDTooLong,
    
    #[msg("Invalid profile URL")]
    InvalidProfileURL,
    
    #[msg("Profile URL is too long")]
    ProfileURLTooLong,
    
    #[msg("Invalid signature for profile verification")]
    InvalidSignature,
    
    #[msg("Unauthorized operation")]
    Unauthorized,
    
    #[msg("Attestation not found")]
    AttestationNotFound,
    
    #[msg("Schema not found")]
    SchemaNotFound,
    
    #[msg("DID account not found")]
    DIDAccountNotFound,
}
