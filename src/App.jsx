import { useState } from "react";

export default function App() {
    const [form, setForm] = useState({
        name: "",
        mobile: "",
        email: "",
        upi_id: "",
        ticket_type: "premium", // premium | non_premium | guest
        ticket_count: 1,        // NEW: number of tickets
    });

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [validationError, setValidationError] = useState(null);

    function handleChange(e) {
        const { name, value } = e.target;

        // Keep ticket_count as a number
        if (name === "ticket_count") {
            const parsed = parseInt(value, 10);
            setForm((prev) => ({
                ...prev,
                ticket_count: isNaN(parsed) ? "" : parsed,
            }));
        } else {
            setForm((prev) => ({ ...prev, [name]: value }));
        }
    }

    async function submitForm(e) {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);
        setValidationError(null);

        try {
            const res = await fetch("https://ticketingsystem-gpos.onrender.com/tickets", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            const data = await res.json();

            if (!res.ok) {
                // FastAPI validation error shape → { detail: [...] }
                if (Array.isArray(data.detail)) {
                    setValidationError(data.detail);
                    throw new Error("Validation error from backend");
                }
                throw new Error(data.detail || "Something went wrong");
            }

            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center p-6">
            <div className="w-full max-w-lg bg-gray-800 rounded-xl p-8 shadow-xl">
                <h1 className="text-2xl font-bold mb-6 text-center">
                    New Year Bash 2026 Ticket
                </h1>

                <form onSubmit={submitForm} className="space-y-4">
                    <input
                        className="w-full p-3 bg-gray-700 rounded focus:ring-2 ring-blue-500"
                        placeholder="Full Name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />

                    <input
                        className="w-full p-3 bg-gray-700 rounded focus:ring-2 ring-blue-500"
                        placeholder="Mobile Number"
                        name="mobile"
                        value={form.mobile}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="email"
                        className="w-full p-3 bg-gray-700 rounded focus:ring-2 ring-blue-500"
                        placeholder="Email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        className="w-full p-3 bg-gray-700 rounded focus:ring-2 ring-blue-500"
                        placeholder="UPI ID"
                        name="upi_id"
                        value={form.upi_id}
                        onChange={handleChange}
                        required
                    />

                    <select
                        name="ticket_type"
                        value={form.ticket_type}
                        onChange={handleChange}
                        className="w-full p-3 bg-gray-700 rounded focus:ring-2 ring-blue-500"
                    >
                        <option value="premium">Premium</option>
                        <option value="non_premium">Non-Premium</option>
                        <option value="guest">Guest</option>
                    </select>

                    {/* NEW: ticket_count input */}
                    <div>
                        <label className="block mb-1 text-sm text-gray-300">
                            Number of Tickets
                        </label>
                        <input
                            type="number"
                            min="1"
                            className="w-full p-3 bg-gray-700 rounded focus:ring-2 ring-blue-500"
                            name="ticket_count"
                            value={form.ticket_count}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        disabled={loading}
                        className="w-full p-3 bg-blue-600 hover:bg-blue-700 rounded mt-4 font-semibold disabled:opacity-50"
                    >
                        {loading ? "Processing..." : "Submit Ticket"}
                    </button>
                </form>

                {error && (
                    <p className="mt-4 text-red-400 text-center font-medium">
                        {error}
                    </p>
                )}

                {validationError && (
                    <div className="mt-4 text-sm text-yellow-300 bg-gray-700 p-3 rounded">
                        <p className="font-semibold mb-1">Validation issues:</p>
                        <ul className="list-disc ml-4">
                            {validationError.map((err, idx) => (
                                <li key={idx}>
                                    {err.loc?.join(" → ")}: {err.msg}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {result && (
                    <div className="mt-6 p-4 bg-gray-700 rounded">
                        <p className="text-green-400 font-semibold">Ticket Generated!</p>
                        <p className="mt-2 text-sm">
                            Ticket ID:{" "}
                            <span className="font-mono break-all">
                                {result.ticket_uid}
                            </span>
                        </p>
                        <p className="text-sm">Email sent to: {result.email}</p>
                        {typeof result.ticket_count !== "undefined" && (
                            <p className="text-sm mt-1">
                                Number of Tickets:{" "}
                                <span className="font-semibold">
                                    {result.ticket_count}
                                </span>
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
