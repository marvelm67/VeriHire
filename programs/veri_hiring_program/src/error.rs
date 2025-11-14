use anchor_lang::prelude::*;

#[error_code]
pub enum HiringError {
    #[msg("Invalid job title")]
    InvalidJobTitle,
    
    #[msg("Invalid job description")]
    InvalidJobDescription,
    
    #[msg("Job title is too long")]
    JobTitleTooLong,
    
    #[msg("Job description is too long")]
    JobDescriptionTooLong,
    
    #[msg("Too many required attestations (max 10)")]
    TooManyRequiredAttestations,
    
    #[msg("Invalid salary range")]
    InvalidSalaryRange,
    
    #[msg("Job listing is not active")]
    JobListingNotActive,
    
    #[msg("Invalid cover letter")]
    InvalidCoverLetter,
    
    #[msg("Cover letter is too long")]
    CoverLetterTooLong,
    
    #[msg("Insufficient attestations provided")]
    InsufficientAttestations,
    
    #[msg("Attestation is not owned by the applicant")]
    AttestationNotOwnedByApplicant,
    
    #[msg("Invalid or expired attestation")]
    InvalidAttestation,
    
    #[msg("Feedback is too long")]
    FeedbackTooLong,
    
    #[msg("Application not found")]
    ApplicationNotFound,
    
    #[msg("Unauthorized operation")]
    Unauthorized,
    
    #[msg("Job listing not found")]
    JobListingNotFound,
    
    #[msg("Application already exists")]
    ApplicationAlreadyExists,
    
    #[msg("Invalid application status transition")]
    InvalidStatusTransition,
    
    #[msg("Required attestation not found")]
    RequiredAttestationNotFound,
    
    #[msg("Attestation schema mismatch")]
    AttestationSchemaMismatch,
}
