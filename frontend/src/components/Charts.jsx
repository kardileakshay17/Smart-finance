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
    Legend
);

const colors = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed", "#0891b2"];

export default function Charts({ data }) {
    const lineData = {
        labels: data.daily_sales.map((d) => d.date),
        datasets: [
            {
                label: "Daily Sales (₹)",
                data: data.daily_sales.map((d) => d.total),
                borderColor: "#2563eb",
                backgroundColor: "#2563eb",
                tension: 0.3,
            },
        ],
    };

    const barData = {
        labels: data.top_products.map((p) => p.name),
        datasets: [
            {
                label: "Revenue (₹)",
                data: data.top_products.map((p) => p.revenue),
                backgroundColor: colors,
            },
        ],
    };

    const donutData = {
        labels: data.category_revenue.map((c) => c.category),
        datasets: [
            {
                data: data.category_revenue.map((c) => c.revenue),
                backgroundColor: colors,
            },
        ],
    };

    return (
        <div className="grid gap-6 lg:grid-cols-2">
            <div className="bg-white p-4 rounded-xl shadow lg:col-span-2">
                <h2 className="font-semibold mb-2">रोजची विक्री</h2>
                <Line data={lineData} />
            </div>
            <div className="bg-white p-4 rounded-xl shadow">
                <h2 className="font-semibold mb-2">टॉप 5 Products</h2>
                <Bar data={barData} />
            </div>
            <div className="bg-white p-4 rounded-xl shadow">
                <h2 className="font-semibold mb-2">Category नुसार Revenue</h2>
                <Doughnut data={donutData} />
            </div>
        </div>
    );
}