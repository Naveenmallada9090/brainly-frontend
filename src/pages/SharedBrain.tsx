import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Loader2, Search, Sparkles, UserX } from "lucide-react";
import { Card } from "../components/Card";
import { Logo } from "../icons/Logo";
import { api, getErrorMessage } from "../lib/api";
import type { SharedBrainData } from "../lib/types";

export function SharedBrain() {
    const { hash } = useParams<{ hash: string }>();
    const [data, setData] = useState<SharedBrainData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await api.get<SharedBrainData>(`/api/v1/brain/${hash}`);
                if (!cancelled) setData(response.data);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        getErrorMessage(err, "This brain link is invalid or sharing was turned off.")
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();
        return () => {
            cancelled = true;
        };
    }, [hash]);

    const filtered = useMemo(() => {
        if (!data) return [];
        const term = searchTerm.trim().toLowerCase();
        if (!term) return data.content;
        return data.content.filter(
            (item) =>
                (item.title?.toLowerCase().includes(term) ?? false) ||
                (item.link?.toLowerCase().includes(term) ?? false)
        );
    }, [data, searchTerm]);

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
                    <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                        <span className="text-purple-600">
                            <Logo />
                        </span>
                        Brainly
                    </Link>
                    <Link
                        to="/signup"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-700"
                    >
                        Build your own
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 text-gray-500">
                        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
                        <p className="mt-3 text-sm">Opening this brain…</p>
                    </div>
                ) : error || !data ? (
                    <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
                        <UserX className="mx-auto h-10 w-10 text-gray-300" />
                        <h1 className="mt-4 text-xl font-semibold text-gray-900">Brain not found</h1>
                        <p className="mt-2 text-sm text-gray-500">{error}</p>
                        <Link
                            to="/signup"
                            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
                        >
                            Start your own brain
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-xl font-bold text-white shadow-lg shadow-purple-500/20">
                                    {data.username.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-wide text-purple-600">
                                        <Sparkles className="h-3.5 w-3.5" />
                                        Shared brain
                                    </p>
                                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                                        {data.username}
                                    </h1>
                                    <p className="text-sm text-gray-500">
                                        {data.content.length} {data.content.length === 1 ? "note" : "notes"} · curated with Brainly
                                    </p>
                                </div>
                            </div>

                            <div className="relative w-full sm:max-w-xs">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                                <input
                                    value={searchTerm}
                                    onChange={(event) => setSearchTerm(event.target.value)}
                                    placeholder="Search this brain…"
                                    className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                                />
                            </div>
                        </div>

                        <div className="mt-8">
                            {filtered.length === 0 ? (
                                <p className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center text-gray-500">
                                    No notes match “{searchTerm}”.
                                </p>
                            ) : (
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {filtered.map((item) => (
                                        <Card
                                            key={item._id}
                                            id={item._id}
                                            type={item.type}
                                            link={item.link}
                                            title={item.title}
                                            pinned={item.pinned}
                                            readOnly
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </main>

            <footer className="border-t border-gray-200 bg-white">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-gray-500 sm:flex-row sm:px-6 lg:px-8">
                    <p>Built with React, Express, MongoDB and Tailwind.</p>
                    <Link to="/signup" className="font-medium text-purple-700 hover:underline">
                        Create your own second brain →
                    </Link>
                </div>
            </footer>
        </div>
    );
}
