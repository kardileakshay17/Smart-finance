import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Tooltip,
    Legend,
    Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Tooltip,
    Legend,
    Filler
);

const colors = [
    "#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed",
    "#0891b2", "#db2777", "#65a30d",
];

export default function Charts({ data }) {
    // Daily spending over time
    const lineData = {
        labels: data.daily_expense.map((d) => d.date),
        datasets: [
            {
                label: "Daily Spending (₹)",
                data: data.daily_expense.map((d) => d.total),
                borderColor: "#dc2626",
                backgroundColor: "rgba(220, 38, 38, 0.15)",
                fill: true,
                tension: 0.3,
            },
        ],
    };

    // Spending split by category
    const donutData = {
        labels: data.expense_by_category.map((c) => c.category),
        datasets: [
            {
                data: data.expense_by_category.map((c) => c.amount),
                backgroundColor: colors,
            },
        ],
    };

    // Income compared with expenses
    const barData = {
        labels: ["Income", "Expenses", "Savings"],
        datasets: [
            {
                label: "Amount (₹)",
                data: [data.income, data.expense, Math.max(data.savings, 0)],
                backgroundColor: ["#16a34a", "#dc2626", "#2563eb"],
            },
        ],
    };

    const noLegend = { plugins: { legend: { display: false } } };

    return (
        <div className="grid gap-6 lg:grid-cols-2">
            <div className="bg-white p-4 rounded-xl shadow lg:col-span-2">
                <h2 className="font-semibold mb-2">Daily Spending</h2>
                <Line data={lineData} />
            </div>

            <div className="bg-white p-4 rounded-xl shadow">
                <h2 className="font-semibold mb-2">Spending by Category</h2>
                <div className="max-w-xs mx-auto">
                    <Doughnut data={donutData} />
                </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow">
                <h2 className="font-semibold mb-2">Income vs Expenses</h2>
                <Bar data={barData} options={noLegend} />
            </div>
        </div>
    );
}