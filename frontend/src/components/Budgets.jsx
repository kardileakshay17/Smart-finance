const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

// Colours for each budget status
const barColor = {
    ok: "bg-green-500",
    warning: "bg-yellow-500",
    exceeded: "bg-red-500",
};

const alertStyle = {
    warning: "bg-yellow-50 border-yellow-400 text-yellow-800",
    danger: "bg-red-50 border-red-400 text-red-800",
};

// Alert messages at the top of the page
export function AlertBanners({ alerts }) {
    if (!alerts || alerts.length === 0) return null;

    return (
        <div className="space-y-2">
            {alerts.map((a, i) => (
                <div
                    key={i}
                    className={`border-l-4 p-3 rounded-lg ${alertStyle[a.level]}`}
                >
                    {a.level === "danger" ? "🚨 " : "⚠️ "}
                    {a.message}
                </div>
            ))}
        </div>
    );
}

// One progress bar per budget category
export function BudgetProgress({ budgets }) {
    if (!budgets || budgets.length === 0) {
        return (
            <div className="bg-white p-4 rounded-xl shadow">
                <h2 className="font-semibold mb-2">Monthly Budgets</h2>
                <p className="text-slate-500">No budgets set yet.</p>
            </div>
        );
    }

    return (
        <div className="bg-white p-4 rounded-xl shadow space-y-4">
            <h2 className="font-semibold">Monthly Budgets</h2>

            {budgets.map((b) => (
                <div key={b.category}>
                    <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium">{b.category}</span>
                        <span className="text-slate-600">
                            {inr(b.spent)} / {inr(b.limit)} ({b.percent}%)
                        </span>
                    </div>

                    <div className="w-full bg-slate-200 rounded-full h-3">
                        <div
                            className={`h-3 rounded-full ${barColor[b.status]}`}
                            style={{ width: `${Math.min(b.percent, 100)}%` }}
                        />
                    </div>

                    {b.status === "exceeded" && (
                        <p className="text-xs text-red-600 mt-1">
                            Over budget by {inr(Math.abs(b.remaining))}
                        </p>
                    )}
                </div>
            ))}
        </div>
    );
}