import { useState } from "react";
import { getInsights, askAI } from "../api";

const healthStyle = {
    Good: "bg-green-100 text-green-700",
    Fair: "bg-yellow-100 text-yellow-700",
    Poor: "bg-red-100 text-red-700",
};

export default function AIPanel({ refreshKey }) {
    const [insights, setInsights] = useState(null);
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [loadingInsights, setLoadingInsights] = useState(false);
    const [loadingAnswer, setLoadingAnswer] = useState(false);
    const [error, setError] = useState("");

    const handleInsights = async () => {
        setLoadingInsights(true);
        setError("");
        try {
            const res = await getInsights();
            if (res.error) setError(res.error);
            else setInsights(res.insights);
        } catch {
            setError("Could not reach the AI. Check that Django is running and the Groq key is set in .env.");
        }
        setLoadingInsights(false);
    };

    const handleAsk = async () => {
        if (!question.trim()) return;
        setLoadingAnswer(true);
        setAnswer("");
        try {
            const res = await askAI(question);
            setAnswer(res.answer || res.error);
        } catch {
            setAnswer("Could not reach the AI. Check that Django is running.");
        }
        setLoadingAnswer(false);
    };

    return (
        <div className="bg-white p-5 rounded-xl shadow space-y-5">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">🤖 AI Financial Insights</h2>
                <button
                    onClick={handleInsights}
                    disabled={loadingInsights}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {loadingInsights ? "Analysing..." : insights ? "Refresh Insights" : "Generate Insights"}
                </button>
            </div>

            {error && <p className="text-red-600 text-sm">{error}</p>}

            {insights && (
                <div className="space-y-4">
                    <div className="bg-slate-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                            <h3 className="font-semibold">Monthly Summary</h3>
                            <span
                                className={`text-xs font-semibold px-2 py-1 rounded-full ${healthStyle[insights.financial_health] || "bg-slate-200 text-slate-700"
                                    }`}
                            >
                                Health: {insights.financial_health}
                            </span>
                        </div>
                        <p className="text-slate-700">{insights.monthly_summary}</p>
                    </div>

                    <div>
                        <h3 className="font-semibold mb-2">Overspending Categories</h3>
                        {insights.overspending?.length ? (
                            <ul className="space-y-2">
                                {insights.overspending.map((o, i) => (
                                    <li key={i} className="border-l-4 border-red-400 bg-red-50 p-3 rounded-lg">
                                        <span className="font-medium">{o.category}:</span> {o.detail}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-green-700">✅ No overspending. All budgets are on track.</p>
                        )}
                    </div>

                    <div>
                        <h3 className="font-semibold mb-2">Saving Tips</h3>
                        <ul className="space-y-2">
                            {insights.saving_tips?.map((tip, i) => (
                                <li key={i} className="border-l-4 border-green-400 bg-green-50 p-3 rounded-lg">
                                    💡 {tip}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            <div className="border-t pt-4 space-y-3">
                <h3 className="font-semibold">Ask the AI</h3>
                <div className="flex gap-2">
                    <input
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAsk()}
                        placeholder="e.g. How can I save 5000 more every month?"
                        className="flex-1 border rounded-lg px-3 py-2"
                    />
                    <button
                        onClick={handleAsk}
                        disabled={loadingAnswer}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                        {loadingAnswer ? "..." : "Ask"}
                    </button>
                </div>
                {answer && (
                    <pre className="whitespace-pre-wrap bg-slate-50 p-3 rounded-lg font-sans text-slate-700">
                        {answer}
                    </pre>
                )}
            </div>

            <p className="text-xs text-slate-400">
                AI can make mistakes. The numbers on the dashboard are the source of truth.
            </p>
        </div>
    );
}