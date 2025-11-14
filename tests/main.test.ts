import { setupTestEnvironment } from "./helpers/setup";
import { setupBasicTests } from "./suites/basic.test";
import { setupAttestationTests } from "./suites/attestation.test";
import { setupHiringTests } from "./suites/hiring.test";
import { setupValidationTests } from "./suites/validation.test";
import { setupVerificationTests } from "./suites/verification.test";
import type { TestContext } from "./helpers/types";

describe("VeriHire Platform Integration", () => {
  let ctx: TestContext;

  before(async () => {
    ctx = await setupTestEnvironment();
  });

  // Setup all test suites with shared context
  setupBasicTests(() => ctx);
  setupAttestationTests(() => ctx);
  setupHiringTests(() => ctx);
  setupValidationTests(() => ctx);
  setupVerificationTests(() => ctx);
});
