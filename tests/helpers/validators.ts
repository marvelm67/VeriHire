import { web3 } from "@coral-xyz/anchor";

// Validation helper functions
export function validateJobTitle(title: string): {
  valid: boolean;
  error?: string;
} {
  if (title.length === 0) {
    return { valid: false, error: "Job title cannot be empty" };
  }
  if (title.length > 200) {
    return { valid: false, error: "Job title too long (max 200 characters)" };
  }
  return { valid: true };
}

export function validateJobDescription(description: string): {
  valid: boolean;
  error?: string;
} {
  if (description.length === 0) {
    return { valid: false, error: "Job description cannot be empty" };
  }
  if (description.length > 2000) {
    return {
      valid: false,
      error: "Job description too long (max 2000 characters)",
    };
  }
  return { valid: true };
}

export function validateFeedback(feedback: string): {
  valid: boolean;
  error?: string;
} {
  if (feedback.length > 1000) {
    return { valid: false, error: "Feedback too long (max 1000 characters)" };
  }
  return { valid: true };
}

export function validateRequiredAttestations(attestations: web3.PublicKey[]): {
  valid: boolean;
  error?: string;
} {
  if (attestations.length === 0) {
    return {
      valid: false,
      error: "At least one required attestation must be specified",
    };
  }
  if (attestations.length > 10) {
    return { valid: false, error: "Too many required attestations (max 10)" };
  }
  return { valid: true };
}

export function validateAttestationOwnership(
  attestation: any,
  applicant: web3.PublicKey
): { valid: boolean; error?: string } {
  if (attestation.recipient !== applicant.toString()) {
    return { valid: false, error: "Attestation not owned by applicant" };
  }
  return { valid: true };
}

export function validateAttestationStatus(attestation: any): {
  valid: boolean;
  error?: string;
} {
  // Check if revoked
  if (attestation.status === "REVOKED") {
    return { valid: false, error: "Attestation has been revoked" };
  }

  // Check if expired
  if (attestation.expiration_time && attestation.expiration_time < Date.now()) {
    return { valid: false, error: "Attestation has expired" };
  }

  // Check if active
  if (attestation.status !== "ACTIVE") {
    return { valid: false, error: "Attestation is not active" };
  }

  return { valid: true };
}

export function validateJobActive(jobListing: any): {
  valid: boolean;
  error?: string;
} {
  if (!jobListing.is_active) {
    return { valid: false, error: "Job listing is not active" };
  }
  return { valid: true };
}

export function validateFirmAuthorization(
  jobCreator: web3.PublicKey,
  requester: web3.PublicKey
): { valid: boolean; error?: string } {
  if (!jobCreator.equals(requester)) {
    return {
      valid: false,
      error: "Unauthorized: Only job creator can perform this action",
    };
  }
  return { valid: true };
}

export function validateDuplicateApplication(
  existingApplications: any[],
  applicant: web3.PublicKey,
  jobListing: web3.PublicKey
): { valid: boolean; error?: string } {
  const alreadyApplied = existingApplications.some(
    (app) =>
      app.applicant === applicant.toString() &&
      app.job_listing === jobListing.toString()
  );

  if (alreadyApplied) {
    return {
      valid: false,
      error: "Duplicate application: Already applied to this job",
    };
  }
  return { valid: true };
}
