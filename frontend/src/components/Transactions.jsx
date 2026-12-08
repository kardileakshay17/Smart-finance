import { useEffect, useState } from "react";
import {
    getCategories,
    getTransactions,
    addTransaction,
    deleteTransaction,
} from "../api";

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

// Today's date as YYYY-MM-DD in local time
const today = () => new Date().toLocaleDateString("en-CA");

export function AddTransactionForm({ onChanged }) {
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({
        title: "",
        type: "expense",
        category: "",
        amount: "",
        date: today(),
    });
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        getCategories().then((list) => {
            setCategories(list);
            if (list.length) setForm((f) => ({ ...f, category: list[0].id }));
        });
    }, []);

    const update = (field) => (e) =>
        setForm({ ...form, [field]: e.target.value });

    const handleSubmit = async () => {
        setMessage("");
        if (!form.title.trim() || !form.amount || !form.category) {
            setMessage("Please fill in title, category and amount.");
            return;
        }
        setSaving(true);
        try {
            await addTransaction({ ...form, amount: Number(form.amount) });
            setForm({ ...form, title: "", amount: "" });
            setMessage("Saved ✔");
            onChanged(); // refresh the dashboard
        } catch (err) {
            const detail = err.response?.data;
            setMessage(detail ? JSON.stringify(detail) : "Could not save. Is Django running?");
        }
        setSaving(false);
    };

    const field = "border rounded-lg px-3 py-2 w-full";

    return (
        <div className="bg-white p-4 rounded-xl shadow space-y-3">
            <h2 className="font-semibold">Add Transaction</h2>

            <div className="grid grid-cols-2 gap-3">
                <select value={form.type} onChange={update("type")} className={field}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                </select>
                <select value={form.category} onChange={update("category")} className={field}>
                    {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
            </div>

            <input
                value={form.title}
                onChange={update("title")}
                placeholder="Title, e.g. Lunch"
                className={field}
            />

            <div className="grid grid-cols-2 gap-3">
                <input
                    type="number"
                    min="1"
                    value={form.amount}
                    onChange={update("amount")}
                    placeholder="Amount (₹)"
                    className={field}
                />
                <input type="date" value={form.date} onChange={update("date")} className={field} />
            </div>

            <button
                onClick={handleSubmit}
                disabled={saving}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
                {saving ? "Saving..." : "Add"}
            </button>

            {message && <p className="text-sm text-slate-600">{message}</p>}
        </div>
    );
}

export function RecentTransactions({ refreshKey, onChanged }) {
    const [items, setItems] = useState([]);

    useEffect(() => {
        getTransactions(10).then(setItems);
    }, [refreshKey]);

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this transaction?")) return;
        await deleteTransaction(id);
        onChanged();
    };

    return (
        <div className="bg-white p-4 rounded-xl shadow">
            <h2 className="font-semibold mb-3">Recent Transactions</h2>

            {items.length === 0 && <p className="text-slate-500">No transactions yet.</p>}

            <ul className="divide-y">
                {items.map((t) => (
                    <li key={t.id} className="py-2 flex items-center justify-between">
                        <div>
                            <p className="font-medium">{t.title}</p>
                            <p className="text-xs text-slate-500">
                                {t.category_name} · {t.date}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={t.type === "income" ? "text-green-600" : "text-red-600"}>
                                {t.type === "income" ? "+" : "-"}
                                {inr(t.amount)}
                            </span>
                            <button
                                onClick={() => handleDelete(t.id)}
                                className="text-slate-400 hover:text-red-600"
                                title="Delete"
                            >
                                ✕
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}