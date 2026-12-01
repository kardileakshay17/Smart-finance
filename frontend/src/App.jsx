import { useEffect, useState } from "react";
import { getSummary } from "./api";
import Charts from "./components/Charts";

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getSummary()
      .then(setData)
      .catch(() => setError("Backend शी कनेक्ट होत नाही"));
  }, []);

  if (error) return <p className="p-8 text-red-600">{error}</p>;
  if (!data) return <p className="p-8">Loading...</p>;

  return (
    <div className="min-h-screen bg-slate-100 p-6 space-y-6">
      <h1 className="text-3xl font-bold">🛒 Smart AI Finance</h1>
      <Charts data={data} />
    </div>
  );
}