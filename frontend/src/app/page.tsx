"use client";

import Image from "next/image";
import { useState } from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useWallet } from "@solana/wallet-adapter-react";
import { PawnShopClient } from "../lib/pawnShopClient";

export default function Home() {
  const { publicKey } = useWallet();
  const [loanAmount, setLoanAmount] = useState(10); // Default 10 SOL
  const [isLoading, setIsLoading] = useState(false);

  const handleOpenLoan = async () => {
    if (!publicKey) return;

    setIsLoading(true);
    try {
      const client = new PawnShopClient({ publicKey });
      const metrics = client.calculateLoanMetrics(loanAmount * 100.5, 100.5); // Mock calculation

      const result = await client.openLoan(loanAmount * 100.5, 30);

      if (result.success) {
        alert("Loan opened successfully!");
        console.log("Transaction:", result);
      } else {
        alert("Error opening loan: " + result.error);
      }
    } catch (error: any) {
      console.error("Error:", error);
      alert("Error: " + (error?.message || "Unknown error"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-background-light dark:bg-background-dark font-display text-slate-900 dark:text-white min-h-screen flex flex-col pb-24">
      {/* --- Header Section --- */}
      <header className="sticky top-0 z-20 bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-primary">
              <span className="material-symbols-outlined">diamond</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">RongRab</h1>
          </div>

          {/* ปุ่มกระดิ่งแจ้งเตือน */}
          <button className="relative flex size-10 items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute top-2 right-2 size-2.5 rounded-full bg-danger border-2 border-background-light dark:border-background-dark"></span>
          </button>
        </div>

        {/* Status Chips & Wallet Button */}
        <div className="flex gap-3 px-4 pb-3 overflow-x-auto no-scrollbar items-center">
          <div className="flex h-9 shrink-0 items-center justify-center gap-x-2 rounded-full bg-surface-dark/50 dark:bg-[#283039] px-3 border border-gray-200 dark:border-gray-700">
            <span className="material-symbols-outlined text-success text-[20px]">
              trending_up
            </span>
            <span className="text-sm font-bold">SOL: $100.50</span>
          </div>

          {/* ปุ่ม Connect Wallet ของจริง */}
          <div className="wallet-adapter-button-trigger">
            <WalletMultiButton
              style={{
                height: "36px",
                borderRadius: "9999px",
                fontSize: "14px",
                backgroundColor: "#283039",
              }}
            />
          </div>
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="flex-1 px-4 py-6 space-y-6">
        {/* Critical Warning Banner (โชว์เฉพาะตอนฉุกเฉิน) */}
        <div className="relative overflow-hidden rounded-xl bg-danger/10 border border-danger/30 p-4">
          <div className="flex items-start gap-3">
            <div className="shrink-0 text-danger mt-0.5">
              <span className="material-symbols-outlined">warning</span>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-danger uppercase tracking-wider mb-1">
                Critical Warning
              </h3>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                Loan <span className="font-bold text-white">#45</span> is at{" "}
                <span className="font-bold text-danger">79% LTV</span>.
                Liquidation imminent.
              </p>
            </div>
          </div>
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-danger/20 blur-2xl"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Loan Calculator */}
          <section className="flex flex-col gap-4 rounded-2xl bg-white dark:bg-surface-dark p-5 shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2 pb-2">
              <span className="material-symbols-outlined text-primary">
                calculate
              </span>
              <h2 className="text-lg font-bold">Loan Calculator</h2>
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Collateral (SOL)
                </label>
                <div className="relative">
                  <input
                    className="w-full bg-gray-50 dark:bg-[#111418] border-none rounded-xl py-3 pl-4 pr-12 text-lg font-bold focus:ring-2 focus:ring-primary/50 text-white"
                    type="number"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">
                    SOL
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Receive (USDC)
                </label>
                <div className="relative">
                  <input
                    className="w-full bg-gray-50 dark:bg-[#111418] border-none rounded-xl py-3 pl-4 pr-12 text-lg font-bold text-gray-400 focus:ring-0"
                    readOnly
                    type="number"
                    value={(loanAmount * 100.5 * 0.8).toFixed(2)} // Mock Calc: Price $100.5 * 80% LTV
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-400">
                    USDC
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button className="flex-1 py-2 rounded-lg bg-gray-100 dark:bg-[#111418] text-sm font-medium text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                  7 Days
                </button>
                <button className="flex-1 py-2 rounded-lg bg-primary/20 text-sm font-bold text-primary ring-1 ring-inset ring-primary/30">
                  30 Days
                </button>
                <button className="flex-1 py-2 rounded-lg bg-gray-100 dark:bg-[#111418] text-sm font-medium text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                  60 Days
                </button>
              </div>

              {publicKey ? (
                <button
                  onClick={handleOpenLoan}
                  disabled={isLoading}
                  className="w-full mt-2 py-3.5 bg-primary hover:bg-blue-600 active:scale-[0.98] transition-all rounded-xl text-white font-bold text-base shadow-lg shadow-primary/25 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <span>Processing...</span>
                  ) : (
                    <>
                      <span>Open Loan</span>
                      <span className="material-symbols-outlined text-[20px]">
                        arrow_forward
                      </span>
                    </>
                  )}
                </button>
              ) : (
                <div className="w-full mt-2">
                  <WalletMultiButton
                    style={{
                      width: "100%",
                      justifyContent: "center",
                      backgroundColor: "#137fec",
                    }}
                  />
                </div>
              )}
            </div>
          </section>

          {/* My Active Loan (Mock Data) */}
          <section className="flex flex-col gap-4 rounded-2xl bg-white dark:bg-surface-dark p-5 shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden">
            <div className="flex items-center justify-between pb-2 z-10">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-400">
                  receipt_long
                </span>
                <h2 className="text-lg font-bold">Loan #45</h2>
              </div>
              <span className="bg-danger/20 text-danger text-xs font-bold px-2 py-1 rounded-md">
                AT RISK
              </span>
            </div>

            {/* Health Gauge */}
            <div className="relative z-10 py-2">
              <div className="flex justify-between items-end mb-2">
                <span className="text-xs font-bold text-gray-500">
                  HEALTH FACTOR
                </span>
                <span className="text-sm font-bold text-danger">
                  79% (DANGER)
                </span>
              </div>
              <div className="h-3 w-full bg-gray-200 dark:bg-[#111418] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-orange-500 to-danger w-[79%] rounded-full relative"></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 z-10">
              <div className="bg-gray-50 dark:bg-[#111418] p-3 rounded-lg">
                <p className="text-xs text-gray-500 mb-0.5">Principal</p>
                <p className="font-bold text-white">50 USDC</p>
              </div>
              <div className="bg-gray-50 dark:bg-[#111418] p-3 rounded-lg">
                <p className="text-xs text-gray-500 mb-0.5">Accrued Interest</p>
                <p className="font-bold text-danger">0.6 USDC</p>
              </div>
            </div>

            <button className="z-10 w-full mt-auto py-3 bg-white dark:bg-[#283039] border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-slate-900 dark:text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors">
              <span className="material-symbols-outlined text-[20px]">
                payments
              </span>
              Repay
            </button>
          </section>
        </div>

        {/* The Outlet */}
        <section>
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="text-xl font-bold">The Outlet</h3>
            <span className="text-sm font-bold text-primary flex items-center gap-0.5 cursor-pointer">
              View All{" "}
              <span className="material-symbols-outlined text-[16px]">
                chevron_right
              </span>
            </span>
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 -mx-4 px-4 snap-x">
            {/* Mock Item 1 */}
            <div className="snap-center shrink-0 w-[280px] bg-white dark:bg-surface-dark rounded-xl p-4 border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col gap-3">
              <div className="relative h-32 rounded-lg bg-gradient-to-br from-blue-600 to-slate-900 overflow-hidden">
                <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-white">
                  <span className="material-symbols-outlined text-[14px]">
                    token
                  </span>{" "}
                  SOL #102
                </div>
                <div className="absolute top-2 right-2 bg-success text-white text-xs font-bold px-2 py-1 rounded shadow-sm">
                  -6% OFF
                </div>
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-gray-500">Asset Value</p>
                  <p className="font-bold text-lg">10 SOL</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Price</p>
                  <p className="font-bold text-lg text-white">$945.00</p>
                </div>
              </div>
              <button className="w-full py-2.5 bg-success hover:bg-green-600 rounded-lg text-white font-bold text-sm shadow-lg shadow-success/20">
                Buy Now
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
