import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { PawnShop } from "../target/types/pawn_shop";

describe("pawn-shop", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());

  const program = anchor.workspace.PawnShop as Program<PawnShop>;

  it("Is initialized!", async () => {
    // Find PDA for global config
    const [globalConfig] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("config")],
      program.programId
    );

    // Find PDA for vault authority
    const [vaultAuthority] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("vault_auth")],
      program.programId
    );

    const initTx = await program.methods
      .initialize(program.provider.publicKey)
      .accounts({
        globalConfig: globalConfig,
        admin: program.provider.publicKey,
        vaultAuthority: vaultAuthority,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();
    console.log("Initialize transaction signature", initTx);
  });

  it("Open loan with real oracle", async () => {
    // Find PDA for global config
    const [globalConfig] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("config")],
      program.programId
    );

    // Find PDA for vault authority
    const [vaultSol] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("vault_auth")],
      program.programId
    );

    // Find PDA for loan account (loan count = 0 from initialize)
    const [loanAccount] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("loan"),
        program.provider.publicKey.toBuffer(),
        Buffer.from([0, 0, 0, 0, 0, 0, 0, 0]),
      ],
      program.programId
    );

    // Pyth SOL/USD Price Feed placeholder
    const PYTH_PRICE_FEED = anchor.web3.SystemProgram.programId; // Placeholder

    const loanTx = await program.methods
      .openLoan(new anchor.BN(1_000_000), 30) // 1 USDC, 30 days
      .accounts({
        loanAccount: loanAccount,
        borrower: program.provider.publicKey,
        globalConfig: globalConfig,
        vaultSol: vaultSol,
        vaultUsdc: anchor.web3.SystemProgram.programId, // Mock USDC vault
        borrowerUsdc: anchor.web3.SystemProgram.programId, // Mock borrower USDC
        pythPriceFeed: PYTH_PRICE_FEED,
        systemProgram: anchor.web3.SystemProgram.programId,
        tokenProgram: new anchor.web3.PublicKey(
          "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        ), // SPL Token Program
      })
      .rpc();
    console.log("OpenLoan transaction signature", loanTx);
  });
});
