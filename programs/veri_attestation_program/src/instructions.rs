use anchor_lang::prelude::*;
use crate::state::*;

#[derive(Accounts)]
#[instruction(name: String)]
pub struct DefineAttestationSchema<'info> {
    #[account(
        init,
        payer = authority,
        space = AttestationSchema::LEN,
        seeds = [b"attestation_schema", name.as_bytes()],
        bump
    )]
    pub schema: Account<'info, AttestationSchema>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct IssueAttestation<'info> {
    #[account(
        init,
        payer = issuer,
        space = AttestationAccount::LEN,
        seeds = [
            b"attestation",
            schema.key().as_ref(),
            recipient.key().as_ref(),
            &Clock::get()?.unix_timestamp.to_le_bytes()
        ],
        bump
    )]
    pub attestation: Account<'info, AttestationAccount>,
    
    pub schema: Account<'info, AttestationSchema>,
    
    /// CHECK: This is the DID account of the recipient
    #[account(
        seeds = [b"did_account", recipient.key().as_ref()],
        bump
    )]
    pub recipient_did: Account<'info, DIDAccount>,
    
    pub recipient: SystemAccount<'info>,
    
    #[account(mut)]
    pub issuer: Signer<'info>,
    
    pub system_program: Program<'info, System>,
    pub clock: Sysvar<'info, Clock>,
}

#[derive(Accounts)]
pub struct RevokeAttestation<'info> {
    #[account(
        mut,
        has_one = issuer,
        constraint = schema.revocable @ crate::error::AttestationError::AttestationNotRevocable
    )]
    pub attestation: Account<'info, AttestationAccount>,
    
    pub schema: Account<'info, AttestationSchema>,
    
    #[account(mut)]
    pub issuer: Signer<'info>,
}

#[derive(Accounts)]
pub struct CreateDIDAccount<'info> {
    #[account(
        init,
        payer = authority,
        space = DIDAccount::LEN,
        seeds = [b"did_account", authority.key().as_ref()],
        bump
    )]
    pub did_account: Account<'info, DIDAccount>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct StoreExternalProfileHash<'info> {
    #[account(
        mut,
        has_one = authority,
        seeds = [b"did_account", authority.key().as_ref()],
        bump
    )]
    pub did_account: Account<'info, DIDAccount>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
}
