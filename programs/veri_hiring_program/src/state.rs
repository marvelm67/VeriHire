use anchor_lang::prelude::*;

/// Job listing account that stores job details and requirements
#[account]
pub struct JobListingAccount {
    /// The firm that posted this job
    pub firm: Pubkey,
    /// Job title
    pub title: String,
    /// Job description
    pub description: String,
    /// List of required attestation schema IDs
    pub required_attestations: Vec<Pubkey>,
    /// Optional salary range (min, max)
    pub salary_range: Option<(u64, u64)>,
    /// Job location
    pub location: String,
    /// Type of job (full-time, part-time, contract, etc.)
    pub job_type: JobType,
    /// When this job was posted
    pub created_at: i64,
    /// Whether this job is currently accepting applications
    pub is_active: bool,
    /// Number of applications received
    pub application_count: u32,
    /// Bump seed for PDA
    pub bump: u8,
}

impl JobListingAccount {
    pub const LEN: usize = 8 + // discriminator
        32 + // firm
        4 + 100 + // title (String)
        4 + 2000 + // description (String)
        4 + (32 * 10) + // required_attestations (Vec<Pubkey>, max 10)
        1 + (8 * 2) + // salary_range (Option<(u64, u64)>)
        4 + 100 + // location (String)
        1 + // job_type (JobType enum)
        8 + // created_at
        1 + // is_active
        4 + // application_count
        1; // bump
}

/// Application status account for tracking individual applications
#[account]
pub struct ApplicationStatusAccount {
    /// The job listing this application is for
    pub job_listing: Pubkey,
    /// The applicant's public key
    pub applicant: Pubkey,
    /// Current status of the application
    pub status: ApplicationStatus,
    /// Cover letter or application message
    pub cover_letter: String,
    /// When the application was submitted
    pub applied_at: i64,
    /// Last time this application was updated
    pub last_updated: i64,
    /// Optional feedback from the hiring firm
    pub feedback: Option<String>,
    /// Bump seed for PDA
    pub bump: u8,
}

impl ApplicationStatusAccount {
    pub const LEN: usize = 8 + // discriminator
        32 + // job_listing
        32 + // applicant
        1 + // status (ApplicationStatus enum)
        4 + 1000 + // cover_letter (String)
        8 + // applied_at
        8 + // last_updated
        1 + 4 + 500 + // feedback (Option<String>)
        1; // bump
}

/// Types of job positions
#[derive(AnchorSerialize, AnchorDeserialize, Clone, Debug, PartialEq)]
pub enum JobType {
    FullTime,
    PartTime,
    Contract,
    Internship,
    Freelance,
    Remote,
    Hybrid,
}

/// Application status enum
#[derive(AnchorSerialize, AnchorDeserialize, Clone, Debug, PartialEq)]
pub enum ApplicationStatus {
    Submitted,
    UnderReview,
    Interview,
    TechnicalAssessment,
    FinalRound,
    Accepted,
    Rejected,
    Withdrawn,
}

/// Metrics for tracking application progress and PMF
#[account]
pub struct ApplicationMetrics {
    /// Total number of jobs posted
    pub total_jobs_posted: u64,
    /// Total number of applications submitted
    pub total_applications: u64,
    /// Total number of applications that reached interview stage
    pub interview_count: u64,
    /// Total number of hires
    pub hire_count: u64,
    /// Conversion rate from application to interview (basis points)
    pub app_to_interview_rate: u16,
    /// Conversion rate from interview to hire (basis points)
    pub interview_to_hire_rate: u16,
    /// Last updated timestamp
    pub last_updated: i64,
}

impl ApplicationMetrics {
    pub const LEN: usize = 8 + // discriminator
        8 + // total_jobs_posted
        8 + // total_applications
        8 + // interview_count
        8 + // hire_count
        2 + // app_to_interview_rate
        2 + // interview_to_hire_rate
        8; // last_updated

    /// Calculate conversion rates
    pub fn update_rates(&mut self) {
        if self.total_applications > 0 {
            self.app_to_interview_rate = 
                ((self.interview_count * 10000) / self.total_applications) as u16;
        }
        
        if self.interview_count > 0 {
            self.interview_to_hire_rate = 
                ((self.hire_count * 10000) / self.interview_count) as u16;
        }
    }
}
