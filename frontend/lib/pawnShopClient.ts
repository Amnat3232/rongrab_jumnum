import {
  Program,
  AnchorProvider,
  web3,
  BN,
  IdlTypes,
  IdlAccounts,
} from "@coral-xyz/anchor";
import {
  Connection,
  PublicKey,
  SystemProgram,
  TOKEN_PROGRAM_ID,
} from "@solana/web3.js";

// Simplified IDL interface for type safety
interface PawnShopIDL {
  version: string;
  name: string;
  instructions: any[];
  accounts: any[];
  types: any[];
  events: any[];
  errors: any[];
}

export class PawnShopClient {
  private connection: Connection;
  private wallet: any;
  private programId: PublicKey;

  constructor(wallet: any, connection?: Connection) {
    this.connection =
      connection ||
      new Connection("https://api.devnet.solana.com", "confirmed");
    this.wallet = wallet;
    this.programId = new PublicKey(
      "HrpH4WHWaVjvGdR9fg3YhCnTTHWzJWKzvWLCUzrN3jci"
    );
  }

  // Get PDAs
  getGlobalConfigPDA() {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("config")],
      this.programId
    );
  }

  getVaultAuthorityPDA() {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("vault_auth")],
      this.programId
    );
  }

  getLoanPDA(borrower: PublicKey, loanIndex: number) {
    return PublicKey.findProgramAddressSync(
      [
        Buffer.from("loan"),
        borrower.toBuffer(),
        Buffer.from(new Uint8Array(new BN(loanIndex).toArray("le", 8))),
      ],
      this.programId
    );
  }

  // Initialize program (requires admin)
  async initialize(founder: PublicKey, adminWallet: any) {
    const [globalConfig] = this.getGlobalConfigPDA();
    const [vaultAuthority] = this.getVaultAuthorityPDA();

    try {
      // This would need the actual IDL file for full implementation
      // For now, this is a mock structure
      const tx = {
        success: true,
        instruction: "initialize",
        accounts: {
          globalConfig,
          admin: adminWallet.publicKey,
          vaultAuthority,
          systemProgram: SystemProgram.programId,
        },
        args: { founder },
      };

      console.log("Mock initialize transaction:", tx);
      return tx;
    } catch (error) {
      console.error("Initialize error:", error);
      return { success: false, error: error.message };
    }
  }

  // Open a new loan
  async openLoan(amountUsdc: number, durationDays: number) {
    const [globalConfig] = this.getGlobalConfigPDA();
    const [vaultAuthority] = this.getVaultAuthorityPDA();
    const [vaultSol] = this.getVaultAuthorityPDA();

    // Get loan count from global config (simplified)
    const loanIndex = 0; // This should be fetched from account
    const [loanAccount] = this.getLoanPDA(this.wallet.publicKey, loanIndex);

    try {
      // Mock transaction structure
      const tx = {
        success: true,
        instruction: "openLoan",
        accounts: {
          loanAccount,
          borrower: this.wallet.publicKey,
          globalConfig,
          vaultSol,
          vaultUsdc: "USDC_VAULT_PUBKEY", // Mock
          borrowerUsdc: "BORROWER_USDC_PUBKEY", // Mock
          pythPriceFeed: "PYTH_PRICE_FEED_PUBKEY", // Mock
          systemProgram: SystemProgram.programId,
          tokenProgram: TOKEN_PROGRAM_ID,
        },
        args: {
          amountUsdcWanted: new BN(amountUsdc * 1_000_000), // Convert to USDC decimals
          durationDays,
        },
      };

      console.log("Mock open loan transaction:", tx);
      return tx;
    } catch (error) {
      console.error("Open loan error:", error);
      return { success: false, error: error.message };
    }
  }

  // Repay an existing loan
  async repayLoan(loanAccount: PublicKey) {
    const [globalConfig] = this.getGlobalConfigPDA();
    const [vaultAuthority] = this.getVaultAuthorityPDA();

    try {
      const tx = {
        success: true,
        instruction: "repayLoan",
        accounts: {
          loanAccount,
          borrower: this.wallet.publicKey,
          globalConfig,
          vaultSol: await this.getVaultAuthorityPDA().then(
            ([pubkey]) => pubkey
          ),
          vaultUsdc: "USDC_VAULT_PUBKEY", // Mock
          borrowerUsdc: "BORROWER_USDC_PUBKEY", // Mock
          systemProgram: SystemProgram.programId,
          tokenProgram: TOKEN_PROGRAM_ID,
        },
      };

      console.log("Mock repay loan transaction:", tx);
      return tx;
    } catch (error) {
      console.error("Repay loan error:", error);
      return { success: false, error: error.message };
    }
  }

  // Get loan details (mock)
  async getLoanAccount(loanPDA: PublicKey) {
    try {
      // Mock loan data
      const mockLoan = {
        borrower: this.wallet.publicKey,
        principalAmount: new BN(50_000_000), // 50 USDC
        interestAmount: new BN(2_500_000), // 2.5 USDC (5%)
        startTimestamp: new BN(Date.now() / 1000),
        durationDays: 30,
        isSeized: false,
        isRepaid: false,
      };

      return mockLoan;
    } catch (error) {
      console.error("Fetch loan error:", error);
      return null;
    }
  }

  // Get global configuration (mock)
  async getGlobalConfig() {
    const [globalConfig] = this.getGlobalConfigPDA();

    try {
      // Mock config data
      const mockConfig = {
        admin: new PublicKey("ADMIN_PUBKEY_MOCK"),
        founderWallet: new PublicKey("FOUNDER_PUBKEY_MOCK"),
        isPaused: false,
        unpauseTimestamp: new BN(0),
        sacrificeMode: false,
        totalLoansCount: new BN(0),
        vaultBump: 255,
      };

      return mockConfig;
    } catch (error) {
      console.error("Fetch config error:", error);
      return null;
    }
  }

  // Get user's SOL balance
  async getSolBalance() {
    try {
      const balance = await this.connection.getBalance(this.wallet.publicKey);
      return balance / 1e9; // Convert lamports to SOL
    } catch (error) {
      console.error("Balance error:", error);
      return 0;
    }
  }

  // Calculate loan metrics
  calculateLoanMetrics(
    amountUsdc: number,
    solPrice: number,
    ltv: number = 0.8
  ) {
    const collateralSol = amountUsdc / solPrice / ltv;
    const interestRate = 0.05; // 5%
    const interestAmount = amountUsdc * interestRate;
    const totalRepayment = amountUsdc + interestAmount;

    return {
      collateralSol,
      interestAmount,
      totalRepayment,
      ltv,
      solPrice,
    };
  }
}
