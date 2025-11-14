import { expect } from "chai";
import { TestContext } from "../helpers/types";

export function setupBasicTests(getCtx: () => TestContext) {
  describe("Setup & Deployment Validation", () => {
    it("Should confirm programs are deployed", async () => {
      const ctx = getCtx();
      try {
        // Check if programs exist on chain
        const attestationProgramInfo =
          await ctx.provider.connection.getAccountInfo(
            ctx.ATTESTATION_PROGRAM_ID
          );
        const hiringProgramInfo = await ctx.provider.connection.getAccountInfo(
          ctx.HIRING_PROGRAM_ID
        );

        expect(attestationProgramInfo).to.not.be.null;
        expect(hiringProgramInfo).to.not.be.null;

        console.log("✅ Both programs are deployed and accessible");
        console.log(
          "📊 Attestation Program size:",
          attestationProgramInfo?.data.length,
          "bytes"
        );
        console.log(
          "📊 Hiring Program size:",
          hiringProgramInfo?.data.length,
          "bytes"
        );
      } catch (error) {
        console.error("❌ Error checking program deployment:", error);
        throw error;
      }
    });

    it("Should get wallet balance", async () => {
      const ctx = getCtx();
      try {
        const balance = await ctx.provider.connection.getBalance(ctx.authority);
        console.log(
          "💰 Wallet balance:",
          balance / 1000000000, // Convert lamports to SOL
          "SOL"
        );

        expect(balance).to.be.greaterThan(0);
      } catch (error) {
        console.error("❌ Error getting balance:", error);
        throw error;
      }
    });

    it("Should validate localnet connection", async () => {
      const ctx = getCtx();
      try {
        const slot = await ctx.provider.connection.getSlot();
        const blockHeight = await ctx.provider.connection.getBlockHeight();

        console.log("⛓️ Current slot:", slot);
        console.log("📦 Current block height:", blockHeight);

        expect(slot).to.be.greaterThan(0);
        expect(blockHeight).to.be.greaterThan(0);
      } catch (error) {
        console.error("❌ Error validating connection:", error);
        throw error;
      }
    });
  });
}
