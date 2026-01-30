import { Program, AnchorProvider, web3, BN } from "@coral-xyz/anchor";
import { Connection, PublicKey, SystemProgram } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";

interface UserData {
  depositedAmount: number;
  borrowedAmount: number;
  reputation: number;
  lastActivity: Date;
}

interface LoanDetails {
  id: string;
  principal: number;
  interest: number;
  collateralAmount: number;
  collateralType: "SOL" | "USDC" | "ETH" | "BTC";
  status: "active" | "liquidated" | "repaid";
  healthFactor: number;
  createdAt: Date;
  duration: number;
}

export class PortfolioManager {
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

  // Get comprehensive user data
  async getUserData(publicKey: PublicKey): Promise<UserData> {
    try {
      // Mock implementation - in production, fetch from blockchain
      const mockData: UserData = {
        depositedAmount: 100,
        borrowedAmount: 50,
        reputation: 750,
        lastActivity: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      };

      return mockData;
    } catch (error) {
      console.error("Error fetching user data:", error);
      throw error;
    }
  }

  // Get all user loans
  async getUserLoans(publicKey: PublicKey): Promise<LoanDetails[]> {
    try {
      // Mock implementation - in production, fetch from program accounts
      const mockLoans: LoanDetails[] = [
        {
          id: "loan_1",
          principal: 50,
          interest: 2.5,
          collateralAmount: 1.2,
          collateralType: "SOL",
          status: "active",
          healthFactor: 125,
          createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          duration: 30,
        },
        {
          id: "loan_2",
          principal: 25,
          interest: 1.25,
          collateralAmount: 0.6,
          collateralType: "SOL",
          status: "repaid",
          healthFactor: 200,
          createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
          duration: 30,
        },
        {
          id: "loan_3",
          principal: 75,
          interest: 3.75,
          collateralAmount: 1.8,
          collateralType: "USDC",
          status: "active",
          healthFactor: 110,
          createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          duration: 60,
        },
      ];

      return mockLoans;
    } catch (error) {
      console.error("Error fetching loans:", error);
      throw error;
    }
  }

  // Calculate portfolio metrics
  async calculatePortfolioMetrics(publicKey: PublicKey): Promise<{
    totalCollateral: number;
    totalDebt: number;
    totalDeposits: number;
    netPosition: number;
    averageHealth: number;
    liquidationRisk: number;
  }> {
    try {
      const userData = await this.getUserData(publicKey);
      const loans = await this.getUserLoans(publicKey);

      const activeLoans = loans.filter((loan) => loan.status === "active");
      const totalDebt = activeLoans.reduce(
        (sum, loan) => sum + loan.principal + loan.interest,
        0
      );
      const totalCollateral = activeLoans.reduce(
        (sum, loan) => sum + loan.collateralAmount,
        0
      );
      const totalDeposits = userData.depositedAmount;
      const netPosition = totalDeposits - totalDebt;

      const averageHealth =
        activeLoans.length > 0
          ? activeLoans.reduce((sum, loan) => sum + loan.healthFactor, 0) /
            activeLoans.length
          : 200;

      const liquidationRisk = activeLoans.filter(
        (loan) => loan.healthFactor < 110
      ).length;

      return {
        totalCollateral,
        totalDebt,
        totalDeposits,
        netPosition,
        averageHealth,
        liquidationRisk,
      };
    } catch (error) {
      console.error("Error calculating metrics:", error);
      throw error;
    }
  }

  // Get transaction history
  async getTransactionHistory(publicKey: PublicKey): Promise<any[]> {
    try {
      // Mock implementation - in production, fetch from transaction signatures
      const mockTransactions = [
        {
          id: "tx_1",
          type: "deposit",
          amount: 100,
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          status: "confirmed",
          signature: "5j7s8G9BL9AcVq...",
        },
        {
          id: "tx_2",
          type: "loan",
          amount: -50,
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          status: "confirmed",
          signature: "2p9s7G8CL9BdWq...",
        },
        {
          id: "tx_3",
          type: "interest_payment",
          amount: -0.5,
          timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          status: "confirmed",
          signature: "8k4t9H7DM8CfExr...",
        },
        {
          id: "tx_4",
          type: "repayment",
          amount: 52.5,
          timestamp: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
          status: "confirmed",
          signature: "3l6u8I9EN8DgFyt...",
        },
      ];

      return mockTransactions;
    } catch (error) {
      console.error("Error fetching transactions:", error);
      throw error;
    }
  }

  // Get risk analysis
  async getRiskAnalysis(publicKey: PublicKey): Promise<{
    overallRisk: "low" | "medium" | "high";
    recommendations: string[];
    diversificationScore: number;
    utilizationRate: number;
  }> {
    try {
      const loans = await this.getUserLoans(publicKey);
      const metrics = await this.calculatePortfolioMetrics(publicKey);

      // Calculate risk factors
      const utilizationRate =
        metrics.totalDeposits > 0
          ? (metrics.totalDebt / metrics.totalDeposits) * 100
          : 0;
      const lowHealthLoans = loans.filter((loan) => loan.healthFactor < 110);
      const concentrationRisk =
        loans.filter((loan) => loan.collateralType === "SOL").length /
        loans.length;

      // Determine overall risk
      let overallRisk: "low" | "medium" | "high";
      if (
        utilizationRate > 80 ||
        lowHealthLoans.length > 1 ||
        metrics.averageHealth < 100
      ) {
        overallRisk = "high";
      } else if (
        utilizationRate > 60 ||
        lowHealthLoans.length === 1 ||
        metrics.averageHealth < 120
      ) {
        overallRisk = "medium";
      } else {
        overallRisk = "low";
      }

      // Generate recommendations
      const recommendations: string[] = [];
      if (utilizationRate > 80)
        recommendations.push(
          "Consider reducing borrowing to improve financial health"
        );
      if (concentrationRisk > 0.8)
        recommendations.push(
          "Diversify collateral across different asset types"
        );
      if (lowHealthLoans.length > 0)
        recommendations.push(
          "Add more collateral to at-risk loans immediately"
        );
      if (metrics.averageHealth < 120)
        recommendations.push(
          "Monitor market conditions and loan performance closely"
        );

      const diversificationScore = 100 - concentrationRisk * 50; // Simplified calculation

      return {
        overallRisk,
        recommendations,
        diversificationScore,
        utilizationRate,
      };
    } catch (error) {
      console.error("Error analyzing risk:", error);
      throw error;
    }
  }

  // Export transaction data
  async exportTransactionHistory(
    publicKey: PublicKey,
    format: "csv" | "json" = "csv"
  ): Promise<string> {
    try {
      const transactions = await this.getTransactionHistory(publicKey);

      if (format === "csv") {
        const headers = ["Date", "Type", "Amount", "Status", "Signature"];
        const rows = transactions.map((tx) => [
          tx.timestamp.toISOString(),
          tx.type,
          tx.amount.toString(),
          tx.status,
          tx.signature || "",
        ]);

        return [headers, ...rows].map((row) => row.join(",")).join("\n");
      } else {
        return JSON.stringify(transactions, null, 2);
      }
    } catch (error) {
      console.error("Error exporting transactions:", error);
      throw error;
    }
  }

  // Get portfolio performance over time
  async getPerformanceChart(
    publicKey: PublicKey,
    period: "7d" | "30d" | "90d" = "30d"
  ): Promise<{
    dates: string[];
    netPosition: number[];
    totalDeposits: number[];
    totalBorrows: number[];
  }> {
    try {
      // Mock time-series data
      const now = new Date();
      const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;

      const dates = Array.from({ length: days + 1 }, (_, i) => {
        const date = new Date(now.getTime() - (days - i) * 24 * 60 * 60 * 1000);
        return date.toLocaleDateString();
      });

      // Generate mock performance data
      const netPosition = Array.from({ length: days + 1 }, (_, i) => {
        const base = 100;
        const growth = i * 2.5; // 2.5% growth rate
        const noise = Math.sin(i * 0.5) * 10; // Add some volatility
        return Math.max(0, base + growth + noise - i * 1); // Slow decline from borrowing
      });

      const totalDeposits = dates.map((_, i) =>
        i === 0 ? 100 : Math.random() > 0.8 ? 25 : 0
      );
      const totalBorrows = dates.map((_, i) =>
        i > 5 && Math.random() > 0.9 ? 30 : 0
      );

      return {
        dates,
        netPosition,
        totalDeposits,
        totalBorrows,
      };
    } catch (error) {
      console.error("Error fetching performance data:", error);
      throw error;
    }
  }
}
