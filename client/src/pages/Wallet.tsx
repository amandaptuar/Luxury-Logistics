import { Navbar } from "@/components/layout/Navbar";
import { useWallet, useTransactions } from "@/hooks/use-wallet";
import { Loader2, Wallet as WalletIcon, ArrowUpRight, ArrowDownRight, IndianRupee } from "lucide-react";
import { motion } from "framer-motion";

export default function WalletPage() {
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: transactions, isLoading: txLoading } = useTransactions();

  if (walletLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-display font-bold mb-8">My Wallet</h1>

        {/* Balance Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-secondary to-black text-white p-8 rounded-3xl shadow-2xl relative overflow-hidden mb-8"
        >
          <div className="absolute -right-10 -top-10 opacity-10">
            <WalletIcon size={200} />
          </div>
          <div className="relative z-10">
            <p className="text-white/60 font-medium tracking-widest uppercase mb-2">Available Balance</p>
            <div className="flex items-center gap-2">
              <IndianRupee size={48} className="text-primary" />
              <h2 className="text-6xl font-display font-bold tracking-tighter">{wallet?.balance?.toLocaleString() || '0'}</h2>
            </div>
            
            <div className="mt-8 flex gap-4">
              <button className="px-6 py-3 bg-primary text-black font-bold rounded-xl hover:scale-105 transition-transform">
                Withdraw Funds
              </button>
              <button className="px-6 py-3 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-colors backdrop-blur-md">
                Add Money
              </button>
            </div>
          </div>
        </motion.div>

        {/* Transactions */}
        <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
          <h3 className="text-xl font-bold mb-6">Recent Transactions</h3>
          
          {txLoading ? (
             <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
          ) : !transactions || transactions.length === 0 ? (
            <div className="text-center p-8 text-muted-foreground">
              <WalletIcon className="mx-auto mb-4 opacity-20" size={48} />
              No transactions yet.
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.map((tx: any) => (
                <div key={tx.id} className="flex items-center justify-between p-4 bg-background border border-border rounded-2xl hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      tx.type === 'withdrawal' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'
                    }`}>
                      {tx.type === 'withdrawal' ? <ArrowUpRight /> : <ArrowDownRight />}
                    </div>
                    <div>
                      <p className="font-bold capitalize">{tx.type}</p>
                      <p className="text-sm text-muted-foreground">{new Date(tx.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-lg ${tx.type === 'withdrawal' ? 'text-red-500' : 'text-green-500'}`}>
                      {tx.type === 'withdrawal' ? '-' : '+'}₹{tx.amount.toLocaleString()}
                    </p>
                    <span className="text-xs px-2 py-1 bg-secondary/5 rounded-md font-semibold">{tx.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
