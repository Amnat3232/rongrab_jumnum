"use client";

import { useState, useEffect } from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useWallet } from "@solana/wallet-adapter-react";
import { PawnShopClient } from "../lib/pawnShopClient";

interface Loan {
  id: string;
  principal: number;
  interest: number;
  collateral: number;
  collateralType: string;
  status: "active" | "liquidated" | "repaid";
  healthFactor: number;
  createdAt: Date;
  duration: number;
}

interface Transaction {
  id: string;
  type: "deposit" | "withdrawal" | "loan" | "repayment";
  amount: number;
  timestamp: Date;
  status: "pending" | "confirmed";
}

export default function PortfolioDashboard() {
  const { publicKey } = useWallet();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalDeposited, setTotalDeposited] = useState(0);
  const [totalBorrowed, setTotalBorrowed] = useState(0);
  const [netPosition, setNetPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (publicKey) {
      fetchUserData();
    }
  }, [publicKey]);

  const fetchUserData = async () => {
    setIsLoading(true);
    try {
      const client = new PawnShopClient({ publicKey });

      // Fetch user's loan history (mock data for now)
      const mockLoans: Loan[] = [
        {
          id: "loan_1",
          principal: 50,
          interest: 2.5,
          collateral: 1.2,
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
          collateral: 0.6,
          collateralType: "SOL",
          status: "repaid",
          healthFactor: 200,
          createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
          duration: 30,
        },
      ];

      // Fetch transaction history (mock data)
      const mockTransactions: Transaction[] = [
        {
          id: "tx_1",
          type: "deposit",
          amount: 100,
          timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          status: "confirmed",
        },
        {
          id: "tx_2",
          type: "loan",
          amount: -50,
          timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          status: "confirmed",
        },
      ];

      setLoans(mockLoans);
      setTransactions(mockTransactions);

      // Calculate totals
      const totalDepositedAmount = mockTransactions
        .filter((tx) => tx.type === "deposit")
        .reduce((sum, tx) => sum + tx.amount, 0);

      const totalBorrowedAmount = mockTransactions
        .filter((tx) => tx.type === "loan")
        .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

      setTotalDeposited(totalDepositedAmount);
      setTotalBorrowed(totalBorrowedAmount);
      setNetPosition(totalDepositedAmount - totalBorrowedAmount);
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-yellow-400";
      case "repaid":
        return "text-green-400";
      case "liquidated":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  const getHealthColor = (factor: number) => {
    if (factor >= 150) return "text-green-400";
    if (factor >= 110) return "text-yellow-400";
    return "text-red-400";
  };

  const getHealthBg = (factor: number) => {
    if (factor >= 150) return "bg-green-500/20";
    if (factor >= 110) return "bg-yellow-500/20";
    return "bg-red-500/20";
  };

  if (!publicKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-dark text-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Portfolio Dashboard</h1>
          <p className="text-gray-400 mb-6">
            Connect your wallet to view your portfolio
          </p>
          <WalletMultiButton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-dark text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Portfolio Dashboard
            </h1>
            <p className="text-gray-400">
              Manage your lending and borrowing activities
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">Wallet</p>
            <p className="text-xs text-gray-500 font-mono">
              {publicKey.toString().slice(0, 8)}...
              {publicKey.toString().slice(-8)}
            </p>
          </div>
        </div>

        {/* Portfolio Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-surface-dark rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Deposited</span>
              <span className="material-symbols-outlined text-green-400">
                trending_up
              </span>
            </div>
            <p className="text-2xl font-bold text-green-400">
              ${totalDeposited.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 mt-1">USDC</p>
          </div>

          <div className="bg-surface-dark rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Total Borrowed</span>
              <span className="material-symbols-outlined text-blue-400">
                account_balance
              </span>
            </div>
            <p className="text-2xl font-bold text-blue-400">
              ${totalBorrowed.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 mt-1">USDC</p>
          </div>

          <div className="bg-surface-dark rounded-xl p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-400 text-sm">Net Position</span>
              <span
                className={`material-symbols-outlined ${
                  netPosition >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {netPosition >= 0 ? "savings" : "trending_down"}
              </span>
            </div>
            <p
              className={`text-2xl font-bold ${
                netPosition >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              ${netPosition.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 mt-1">USDC</p>
          </div>
        </div>

        {/* Active Loans */}
        <div className="bg-surface-dark rounded-xl p-6 border border-gray-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Active Loans</h2>
            <span className="bg-blue-500/20 text-blue-400 text-sm px-3 py-1 rounded-full">
              {loans.filter((l) => l.status === "active").length} Active
            </span>
          </div>

          {loans.length === 0 ? (
            <div className="text-center py-12">
              <span className="material-symbols-outlined text-4xl text-gray-500 mb-4">
                receipt_long
              </span>
              <p className="text-gray-400">
                No loans found. Open your first loan!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {loans.map((loan) => (
                <div
                  key={loan.id}
                  className="border border-gray-700 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold text-white">
                        Loan {loan.id.split("_")[1]}
                      </p>
                      <p className={`text-xs ${getStatusColor(loan.status)}`}>
                        {loan.status.toUpperCase()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-400">
                        {loan.collateral} {loan.collateralType}
                      </p>
                      <p className="text-xs text-gray-500">Collateral</p>
                    </div>
                  </div>

                  {/* Health Factor */}
                  <div
                    className={`rounded-lg p-3 mb-3 ${getHealthBg(
                      loan.healthFactor
                    )}`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-300">
                        Health Factor
                      </span>
                      <span
                        className={`font-bold ${getHealthColor(
                          loan.healthFactor
                        )}`}
                      >
                        {loan.healthFactor.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                      <div
                        className={`h-full rounded-full ${
                          loan.healthFactor >= 150
                            ? "bg-green-500"
                            : loan.healthFactor >= 110
                            ? "bg-yellow-500"
                            : "bg-red-500"
                        }`}
                        style={{
                          width: `${Math.min(loan.healthFactor / 2, 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Loan Details */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-400">Principal</p>
                      <p className="font-semibold">${loan.principal} USDC</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Interest</p>
                      <p className="font-semibold">${loan.interest} USDC</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Duration</p>
                      <p className="font-semibold">{loan.duration} days</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Created</p>
                      <p className="font-semibold">
                        {loan.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {loan.status === "active" && (
                    <div className="flex gap-2 mt-4">
                      <button className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium">
                        Repay Loan
                      </button>
                      <button className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg font-medium">
                        Add Collateral
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transaction History */}
        <div className="bg-surface-dark rounded-xl p-6 border border-gray-800">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Transaction History</h2>
            <span className="bg-purple-500/20 text-purple-400 text-sm px-3 py-1 rounded-full">
              {transactions.length} Transactions
            </span>
          </div>

          {transactions.length === 0 ? (
            <div className="text-center py-8">
              <span className="material-symbols-outlined text-4xl text-gray-500 mb-4">
                history
              </span>
              <p className="text-gray-400">No transactions found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-400">Type</th>
                    <th className="text-left py-3 px-4 text-gray-400">
                      Amount
                    </th>
                    <th className="text-left py-3 px-4 text-gray-400">Date</th>
                    <th className="text-left py-3 px-4 text-gray-400">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="border-b border-gray-800">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`material-symbols-outlined text-lg ${
                              tx.type === "deposit"
                                ? "text-green-400"
                                : tx.type === "withdrawal"
                                ? "text-yellow-400"
                                : tx.type === "loan"
                                ? "text-blue-400"
                                : "text-purple-400"
                            }`}
                          >
                            {tx.type === "deposit"
                              ? "add_circle"
                              : tx.type === "withdrawal"
                              ? "remove_circle"
                              : tx.type === "loan"
                              ? "account_balance"
                              : "payments"}
                          </span>
                          <span className="capitalize">{tx.type}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-semibold ${
                            tx.amount > 0 ? "text-green-400" : "text-red-400"
                          }`}
                        >
                          {tx.amount > 0 ? "+" : ""}
                          {Math.abs(tx.amount).toFixed(2)} USDC
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-300">
                        {tx.timestamp.toLocaleString()}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            tx.status === "confirmed"
                              ? "bg-green-500/20 text-green-400"
                              : "bg-yellow-500/20 text-yellow-400"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
