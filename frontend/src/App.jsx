import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import CountUp from "react-countup";
import { Toaster } from "react-hot-toast";
import { Wallet, TrendingUp, TrendingDown, PiggyBank, Percent } from "lucide-react";

import { getSummary } from "./api";
import Charts from "./components/Charts";
import { AlertBanners, BudgetProgress } from "./components/Budgets";
import { AddTransactionForm, RecentTransactions } from "./components/Transactions";
import AIPanel from "./components/AIPanel";

// Format a number as Indian Rupees, e.g. ₹1,25,000
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

// Animation settings: cards appear one after another
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

function StatCard({ title, icon: Icon, tint, children }) {
  return (
    <motion.div
      variants={item}
      whileHover={{ y: -4 }}
      className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <span className={`p-2 rounded-xl ${tint}`}>
          <Icon size={18} />
        </span>
      </div>
      <p className="text-2xl font-bold mt-3 text-slate-800">{children}</p>
    </motion.div>
  );
}

// Fades a section in when it scrolls into view
function Section({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const [data, setData] = useState(null);
  const [days, setDays] = useState(30);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0); // bump to reload everything

  const reload = () => setRefresh((n) => n + 1);

  useEffect(() => {
    setError("");
    getSummary(days)
      .then(setData)
      .catch(() => setError("Cannot connect to the backend. Is Django running?"));
  }, [days, refresh]);

  if (error) return <p className="p-8 text-red-600">{error}</p>;
  if (!data)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
      </div>
    );

  return (
    <div className="min-h-screen">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-white/20 rounded-xl">
              <Wallet size={24} />
            </span>
            <div>
              <h1 className="text-2xl font-bold">SmartFinance AI</h1>
              <p className="text-sm text-blue-100">Track, budget and save smarter</p>
            </div>
          </div>
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="bg-white/20 border border-white/30 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
          >
            <option className="text-slate-800" value={7}>Last 7 days</option>
            <option className="text-slate-800" value={30}>Last 30 days</option>
            <option className="text-slate-800" value={90}>Last 90 days</option>
          </select>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        <AlertBanners alerts={data.alerts} />

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid gap-4 grid-cols-2 lg:grid-cols-4"
        >
          <StatCard title="Income" icon={TrendingUp} tint="bg-green-100 text-green-600">
            <CountUp end={data.income} duration={1} formattingFn={inr} />
          </StatCard>
          <StatCard title="Expenses" icon={TrendingDown} tint="bg-red-100 text-red-600">
            <CountUp end={data.expense} duration={1} formattingFn={inr} />
          </StatCard>
          <StatCard title="Savings" icon={PiggyBank} tint="bg-blue-100 text-blue-600">
            <CountUp end={data.savings} duration={1} formattingFn={inr} />
          </StatCard>
          <StatCard title="Savings Rate" icon={Percent} tint="bg-purple-100 text-purple-600">
            <CountUp end={data.savings_rate} duration={1} decimals={1} suffix="%" />
          </StatCard>
        </motion.div>

        <Section className="grid gap-6 lg:grid-cols-2">
          <AddTransactionForm onChanged={reload} />
          <RecentTransactions refreshKey={refresh} onChanged={reload} />
        </Section>

        <Section>
          <Charts data={data} />
        </Section>

        <Section>
          <BudgetProgress budgets={data.budgets} />
        </Section>

        <Section>
          <AIPanel />
        </Section>
      </main>
    </div>
  );
}