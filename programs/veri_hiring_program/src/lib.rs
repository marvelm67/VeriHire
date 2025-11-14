use anchor_lang::prelude::*;

declare_id!("EWBp52Wfhdvm5WNdbvEt3dor4J9csXUAG3N5YVpLwCwQ");

pub mod error;
pub mod instructions;
pub mod processor;
pub mod state;

use instructions::*;
use state::*;

#[program]
pub mod veri_hiring_program {
    use super::*;

    /// Create a new job listing with attestation requirements
    pub fn create_job_listing(
        ctx: Context<CreateJobListing>,
        title: String,
        description: String,
        required_attestations: Vec<Pubkey>,
        salary_range: Option<(u64, u64)>,
        location: String,
        job_type: JobType,
    ) -> Result<()> {
        processor::create_job_listing(
            ctx,
            title,
            description,
            required_attestations,
            salary_range,
            location,
            job_type,
        )
    }

    /// Apply to a job with attestation gating
    pub fn application_gate(
        ctx: Context<ApplicationGate>,
        cover_letter: String,
    ) -> Result<()> {
        processor::application_gate(ctx, cover_letter)
    }

    /// Modify application status (by hiring firm)
    pub fn modify_application_status(
        ctx: Context<ModifyApplicationStatus>,
        new_status: ApplicationStatus,
        feedback: Option<String>,
    ) -> Result<()> {
        processor::modify_application_status(ctx, new_status, feedback)
    }

    /// Update job listing (by hiring firm)
    pub fn update_job_listing(
        ctx: Context<UpdateJobListing>,
        title: Option<String>,
        description: Option<String>,
        is_active: Option<bool>,
    ) -> Result<()> {
        processor::update_job_listing(ctx, title, description, is_active)
    }

    /// Close job listing
    pub fn close_job_listing(ctx: Context<CloseJobListing>) -> Result<()> {
        processor::close_job_listing(ctx)
    }
}
