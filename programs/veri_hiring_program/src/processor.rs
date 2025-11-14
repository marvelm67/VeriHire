use anchor_lang::prelude::*;
use crate::instructions::*;
use crate::state::*;
use crate::error::HiringError;
use veri_attestation_program::state::AttestationAccount;

pub fn create_job_listing(
    ctx: Context<CreateJobListing>,
    title: String,
    description: String,
    required_attestations: Vec<Pubkey>,
    salary_range: Option<(u64, u64)>,
    location: String,
    job_type: JobType,
) -> Result<()> {
    let job_listing = &mut ctx.accounts.job_listing;
    let clock = Clock::get()?;
    
    // Validate inputs
    require!(!title.is_empty(), HiringError::InvalidJobTitle);
    require!(!description.is_empty(), HiringError::InvalidJobDescription);
    require!(title.len() <= 100, HiringError::JobTitleTooLong);
    require!(description.len() <= 2000, HiringError::JobDescriptionTooLong);
    require!(required_attestations.len() <= 10, HiringError::TooManyRequiredAttestations);
    
    // Validate salary range if provided
    if let Some((min_salary, max_salary)) = salary_range {
        require!(min_salary <= max_salary, HiringError::InvalidSalaryRange);
    }
    
    job_listing.firm = ctx.accounts.firm.key();
    job_listing.title = title.clone();
    job_listing.description = description;
    job_listing.required_attestations = required_attestations.clone();
    job_listing.salary_range = salary_range;
    job_listing.location = location;
    job_listing.job_type = job_type;
    job_listing.created_at = clock.unix_timestamp;
    job_listing.is_active = true;
    job_listing.application_count = 0;
    job_listing.bump = ctx.bumps.job_listing;
    
    msg!(
        "Job listing created: '{}' by firm: {} with {} required attestations",
        title,
        job_listing.firm,
        required_attestations.len()
    );
    
    Ok(())
}

pub fn application_gate(
    ctx: Context<ApplicationGate>,
    cover_letter: String,
) -> Result<()> {
    let application = &mut ctx.accounts.application;
    let job_listing = &mut ctx.accounts.job_listing;
    let applicant = ctx.accounts.applicant.key();
    let clock = Clock::get()?;
    
    // Validate cover letter
    require!(!cover_letter.is_empty(), HiringError::InvalidCoverLetter);
    require!(cover_letter.len() <= 1000, HiringError::CoverLetterTooLong);
    
    // Verify that applicant has all required attestations
    // This would typically involve checking remaining_accounts for attestations
    // For now, we'll implement a basic structure and log the requirement
    if !job_listing.required_attestations.is_empty() {
        // In a full implementation, you would:
        // 1. Iterate through remaining_accounts
        // 2. Verify each attestation belongs to the applicant
        // 3. Check attestation validity (not revoked, not expired)
        // 4. Ensure all required attestations are present
        
        msg!(
            "Applicant {} must provide {} attestations",
            applicant,
            job_listing.required_attestations.len()
        );
        
        // Basic validation: check if we have enough remaining accounts
        let remaining_accounts = &ctx.remaining_accounts;
        require!(
            remaining_accounts.len() >= job_listing.required_attestations.len(),
            HiringError::InsufficientAttestations
        );
        
        // Verify each required attestation
        for (i, _required_attestation_schema) in job_listing.required_attestations.iter().enumerate() {
            if i < remaining_accounts.len() {
                let attestation_account_info = &remaining_accounts[i];
                
                // Deserialize the attestation account
                let attestation_data = attestation_account_info.try_borrow_data()?;
                let attestation = AttestationAccount::try_deserialize(&mut &attestation_data[8..])?;
                
                // Verify attestation belongs to applicant
                require!(
                    attestation.recipient == applicant,
                    HiringError::AttestationNotOwnedByApplicant
                );
                
                // Check if attestation is valid (not revoked, not expired)
                require!(
                    attestation.is_valid(clock.unix_timestamp),
                    HiringError::InvalidAttestation
                );
                
                msg!(
                    "Verified attestation for schema: {} owned by: {}",
                    attestation.schema,
                    applicant
                );
            }
        }
    }
    
    // Create application
    application.job_listing = job_listing.key();
    application.applicant = applicant;
    application.status = ApplicationStatus::Submitted;
    application.cover_letter = cover_letter;
    application.applied_at = clock.unix_timestamp;
    application.last_updated = clock.unix_timestamp;
    application.feedback = None;
    application.bump = ctx.bumps.application;
    
    // Update job listing application count
    job_listing.application_count += 1;
    
    msg!(
        "Application submitted by {} for job: {}",
        applicant,
        job_listing.title
    );
    
    Ok(())
}

pub fn modify_application_status(
    ctx: Context<ModifyApplicationStatus>,
    new_status: ApplicationStatus,
    feedback: Option<String>,
) -> Result<()> {
    let application = &mut ctx.accounts.application;
    let clock = Clock::get()?;
    
    // Validate feedback length if provided
    if let Some(ref feedback_text) = feedback {
        require!(feedback_text.len() <= 500, HiringError::FeedbackTooLong);
    }
    
    let old_status = application.status.clone();
    
    application.status = new_status.clone();
    application.feedback = feedback.clone();
    application.last_updated = clock.unix_timestamp;
    
    msg!(
        "Application status updated from {:?} to {:?} for applicant: {}",
        old_status,
        new_status,
        application.applicant
    );
    
    if let Some(feedback_text) = feedback {
        msg!("Feedback provided: {}", feedback_text);
    }
    
    Ok(())
}

pub fn update_job_listing(
    ctx: Context<UpdateJobListing>,
    title: Option<String>,
    description: Option<String>,
    is_active: Option<bool>,
) -> Result<()> {
    let job_listing = &mut ctx.accounts.job_listing;
    let _clock = Clock::get()?;
    
    // Update title if provided
    if let Some(new_title) = title {
        require!(!new_title.is_empty(), HiringError::InvalidJobTitle);
        require!(new_title.len() <= 100, HiringError::JobTitleTooLong);
        job_listing.title = new_title;
    }
    
    // Update description if provided
    if let Some(new_description) = description {
        require!(!new_description.is_empty(), HiringError::InvalidJobDescription);
        require!(new_description.len() <= 2000, HiringError::JobDescriptionTooLong);
        job_listing.description = new_description;
    }
    
    // Update active status if provided
    if let Some(active) = is_active {
        job_listing.is_active = active;
        
        if !active {
            msg!("Job listing '{}' has been deactivated", job_listing.title);
        } else {
            msg!("Job listing '{}' has been reactivated", job_listing.title);
        }
    }
    
    msg!(
        "Job listing '{}' updated by firm: {}",
        job_listing.title,
        job_listing.firm
    );
    
    Ok(())
}

pub fn close_job_listing(ctx: Context<CloseJobListing>) -> Result<()> {
    let job_listing = &mut ctx.accounts.job_listing;
    
    job_listing.is_active = false;
    
    msg!(
        "Job listing '{}' closed by firm: {} with {} applications",
        job_listing.title,
        job_listing.firm,
        job_listing.application_count
    );
    
    Ok(())
}
