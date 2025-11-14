use anchor_lang::prelude::*;
use crate::state::*;
use veri_attestation_program::{program::VeriAttestationProgram, state::AttestationAccount};

#[derive(Accounts)]
#[instruction(title: String)]
pub struct CreateJobListing<'info> {
    #[account(
        init,
        payer = firm,
        space = JobListingAccount::LEN,
        seeds = [b"job_listing", firm.key().as_ref(), title.as_bytes()],
        bump
    )]
    pub job_listing: Account<'info, JobListingAccount>,
    
    #[account(mut)]
    pub firm: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ApplicationGate<'info> {
    #[account(
        init,
        payer = applicant,
        space = ApplicationStatusAccount::LEN,
        seeds = [
            b"application",
            job_listing.key().as_ref(),
            applicant.key().as_ref()
        ],
        bump
    )]
    pub application: Account<'info, ApplicationStatusAccount>,
    
    #[account(
        constraint = job_listing.is_active @ crate::error::HiringError::JobListingNotActive
    )]
    pub job_listing: Account<'info, JobListingAccount>,
    
    /// CHECK: This account's constraints are checked in the processor
    pub applicant_did: UncheckedAccount<'info>,
    
    #[account(mut)]
    pub applicant: Signer<'info>,
    
    pub system_program: Program<'info, System>,
    
    /// The attestation program for CPI calls
    pub attestation_program: Program<'info, VeriAttestationProgram>,
}

#[derive(Accounts)]
pub struct ModifyApplicationStatus<'info> {
    #[account(
        mut,
        seeds = [
            b"application",
            job_listing.key().as_ref(),
            application.applicant.as_ref()
        ],
        bump = application.bump
    )]
    pub application: Account<'info, ApplicationStatusAccount>,
    
    #[account(
        has_one = firm,
        seeds = [b"job_listing", firm.key().as_ref(), job_listing.title.as_bytes()],
        bump = job_listing.bump
    )]
    pub job_listing: Account<'info, JobListingAccount>,
    
    #[account(mut)]
    pub firm: Signer<'info>,
}

#[derive(Accounts)]
pub struct UpdateJobListing<'info> {
    #[account(
        mut,
        has_one = firm,
        seeds = [b"job_listing", firm.key().as_ref(), job_listing.title.as_bytes()],
        bump = job_listing.bump
    )]
    pub job_listing: Account<'info, JobListingAccount>,
    
    #[account(mut)]
    pub firm: Signer<'info>,
}

#[derive(Accounts)]
pub struct CloseJobListing<'info> {
    #[account(
        mut,
        has_one = firm,
        seeds = [b"job_listing", firm.key().as_ref(), job_listing.title.as_bytes()],
        bump = job_listing.bump
    )]
    pub job_listing: Account<'info, JobListingAccount>,
    
    #[account(mut)]
    pub firm: Signer<'info>,
}

/// Additional context accounts for attestation verification
#[derive(Accounts)]
pub struct VerifyAttestation<'info> {
    /// The attestation account to verify
    pub attestation: Account<'info, AttestationAccount>,
    
    /// The applicant who should own this attestation
    /// CHECK: Verified in processor logic
    pub applicant: UncheckedAccount<'info>,
}

/// Remaining accounts for multiple attestation verification
pub struct AttestationVerificationAccounts<'info> {
    pub attestations: Vec<Account<'info, AttestationAccount>>,
}
