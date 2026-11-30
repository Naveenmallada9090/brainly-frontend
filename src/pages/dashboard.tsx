import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Copy, FolderOpen, Menu, Search, Share2 } from "lucide-react";
import { Card } from "../components/Card";
import { CreateContentModal } from "../components/CreateContentModal";
import { Sidebar } from "../components/Sidebar";
import type { FilterType } from "../components/Sidebar";
import { useToast } from "../components/Toast";
import { PlusIcon } from "../icons/PlusIcon";
import { useAuth } from "../context/AuthContext";
import { useContent } from "../hooks/useContent";
import { api, getErrorMessage } from "../lib/api";
import type { ContentItem } from "../lib/types";

const filters: { value: FilterType; title: string; description: string }[] = [
    { value: "all", title: "All notes", description: "Everything you have saved, in one place." },
    { value: "youtube", title: "YouTube", description: "Talks, tutorials and videos worth keeping." },
    { value: "twitter", title: "Twitter", description: "Threads and posts you want to revisit." },
    { value: "document", title: "Documents", description: "Docs, guides and long reads." },
    { value: "link", title: "Links", description: "Bookmarks from around the web." },
    { value: "tag", title: "Tags", description: "Topics you are collecting." },
];

export function Dashboard() {
    const navigate = useNavigate();
    const toast = useToast();
    const { username, logout } = useAuth();
    const { contents, loading, error, refresh, deleteContent, togglePin } = useContent();

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<ContentItem | null>(null);
    const [shareOpen, setShareOpen] = useState(false);
    const [shareUrl, setShareUrl] = useState<string | null>(null);
    const [sharing, setSharing] = useState(false);
    const [copied, setCopied] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedFilter, setSelectedFilter] = useState<FilterType>("all");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const counts = useMemo(() => ({
        all: contents.length,
        twitter: contents.filter((item) => item.type === "twitter").length,
        youtube: contents.filter((item) => item.type === "youtube").length,
        document: contents.filter((item) => item.type === "document").length,
        link: contents.filter((item) => item.type === "link").length,
        tag: contents.filter((item) => item.type === "tag").length,
    }), [contents]);

    const activeFilter = filters.find((filter) => filter.value === selectedFilter) ?? filters[0];

    const filtered = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        return [...contents]
            .filter((item) => {
                const matchesSearch =
                    !term ||
                    (item.title?.toLowerCase().includes(term) ?? false) ||
                    (item.link?.toLowerCase().includes(term) ?? false) ||
                    (item.type?.toLowerCase().includes(term) ?? false);
                const matchesFilter = selectedFilter === "all" || item.type === selectedFilter;
                return matchesSearch && matchesFilter;
            })
            .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
    }, [contents, searchTerm, selectedFilter]);

    useEffect(() => {
        if (copied) {
            const timer = window.setTimeout(() => setCopied(false), 2000);
            return () => window.clearTimeout(timer);
        }
    }, [copied]);

    const handleDelete = async (id: string) => {
        await deleteContent(id);
    };

    const openShare = async () => {
        setSharing(true);
        try {
            const response = await api.post<{ hash: string }>("/api/v1/brain/share", { share: true });
            setShareUrl(`${window.location.origin}/share/${response.data.hash}`);
            setShareOpen(true);
        } catch (err) {
            toast(getErrorMessage(err, "Could not create a share link"), "error");
        } finally {
            setSharing(false);
        }
    };

    const copyShareUrl = async () => {
        if (!shareUrl) return;
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            toast("Link copied to clipboard", "success");
        } catch {
            toast("Could not copy the link", "error");
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/signin", { replace: true });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar
                allCount={counts.all}
                twitterCount={counts.twitter}
                youtubeCount={counts.youtube}
                docsCount={counts.document}
                linksCount={counts.link}
                tagsCount={counts.tag}
                activeFilter={selectedFilter}
                onFilterSelect={(filter) => {
                    setSelectedFilter(filter);
                    setSidebarOpen(false);
                }}
                username={username ?? "You"}
                onLogout={handleLogout}
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <main className="md:pl-72">
                <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between gap-3 md:hidden">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-lg border border-gray-200 bg-white p-2 text-gray-600"
                            aria-label="Open menu"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <span className="text-lg font-semibold text-gray-900">Brainly</span>
                        <button
                            onClick={() => setModalOpen(true)}
                            className="rounded-lg bg-purple-600 p-2 text-white"
                            aria-label="Add note"
                        >
                            <PlusIcon />
                        </button>
                    </div>

                    <header className="mt-4 flex flex-col gap-4 sm:mt-0 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-gray-900">{activeFilter.title}</h1>
                            <p className="mt-1 text-gray-500">{activeFilter.description}</p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                            <button
                                onClick={() => setModalOpen(true)}
                                className="hidden items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-700 sm:inline-flex"
                            >
                                <PlusIcon />
                                Add note
                            </button>
                            <button
                                onClick={openShare}
                                disabled={sharing}
                                className="inline-flex items-center gap-2 rounded-lg border border-purple-200 bg-white px-4 py-2 text-sm font-medium text-purple-700 transition-colors hover:bg-purple-50 disabled:opacity-60"
                            >
                                <Share2 className="h-4 w-4" />
                                {sharing ? "Preparing…" : "Share brain"}
                            </button>
                        </div>
                    </header>

                    <div className="mt-6 flex items-center gap-3">
                        <div className="relative w-full max-w-sm">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                placeholder="Search your notes…"
                                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                            />
                        </div>
                        <span className="hidden text-sm text-gray-500 sm:block">
                            {counts.all} {counts.all === 1 ? "note" : "notes"}
                        </span>
                    </div>

                    <div className="mt-6">
                        {loading ? (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {Array.from({ length: 6 }).map((_, index) => (
                                    <div key={index} className="h-[360px] animate-pulse rounded-2xl border border-gray-200 bg-white p-4">
                                        <div className="h-4 w-16 rounded bg-gray-100" />
                                        <div className="mt-3 h-4 w-3/4 rounded bg-gray-100" />
                                        <div className="mt-6 h-40 rounded-lg bg-gray-100" />
                                    </div>
                                ))}
                            </div>
                        ) : error ? (
                            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
                                <p className="font-medium text-red-700">{error}</p>
                                <button
                                    onClick={() => refresh()}
                                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                                >
                                    Try again
                                </button>
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-20 text-center">
                                <FolderOpen className="h-12 w-12 text-gray-300" />
                                <h2 className="mt-4 text-lg font-semibold text-gray-900">
                                    {contents.length === 0 ? "Your brain is empty" : "No notes match your search"}
                                </h2>
                                <p className="mt-1 max-w-sm text-sm text-gray-500">
                                    {contents.length === 0
                                        ? "Save your first video, tweet, doc or link and it will show up here."
                                        : "Try a different keyword or switch back to all notes."}
                                </p>
                                {contents.length === 0 && (
                                    <button
                                        onClick={() => setModalOpen(true)}
                                        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
                                    >
                                        <PlusIcon />
                                        Add your first note
                                    </button>
                                )}
                            </div>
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
                                        onDelete={handleDelete}
                                        onTogglePin={togglePin}
                                        onEdit={() => setEditing(item)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <CreateContentModal
                open={modalOpen || Boolean(editing)}
                editing={editing}
                onClose={() => {
                    setModalOpen(false);
                    setEditing(null);
                }}
                onSaved={() => {
                    refresh(true);
                }}
            />

            {shareOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm" onClick={() => setShareOpen(false)} />
                    <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-purple-700">
                                <Share2 className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">Share your brain</h2>
                                <p className="text-sm text-gray-500">Anyone with this link can view your notes.</p>
                            </div>
                        </div>

                        <div className="mt-5 flex gap-2">
                            <input
                                readOnly
                                value={shareUrl ?? ""}
                                className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none"
                            />
                            <button
                                onClick={copyShareUrl}
                                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white hover:bg-purple-700"
                            >
                                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                {copied ? "Copied" : "Copy"}
                            </button>
                        </div>

                        <div className="mt-5 flex items-center justify-between">
                            <a
                                href={shareUrl ?? "#"}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-medium text-purple-700 hover:underline"
                            >
                                Open shared view →
                            </a>
                            <button
                                onClick={() => setShareOpen(false)}
                                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
