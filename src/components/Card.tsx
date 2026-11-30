import {
    ExternalLink,
    FileText,
    Link2,
    Pencil,
    Pin,
    Tags,
    Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useToast } from "./Toast";

declare global {
    interface Window {
        twttr?: {
            widgets?: {
                load: (element: HTMLElement) => void;
            };
        };
    }
}

function getYouTubeId(url: string): string | null {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/v\/|youtu\.be\/|youtube\.com\/shorts\/)([^#&\n]+)/,
        /youtube\.com\/watch\?.*v=([^#&\n]+)/,
    ];
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) return match[1];
    }
    return null;
}

function getYouTubeEmbedUrl(url: string): string | null {
    const id = getYouTubeId(url);
    return id ? `https://www.youtube.com/embed/${id}` : null;
}

function getHostname(url: string): string {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return url;
    }
}

const typeStyles: Record<string, string> = {
    youtube: "bg-red-50 text-red-600",
    twitter: "bg-sky-50 text-sky-600",
    document: "bg-indigo-50 text-indigo-600",
    link: "bg-amber-50 text-amber-700",
    tag: "bg-emerald-50 text-emerald-700",
};

interface CardProps {
    title: string;
    link: string;
    type: string;
    id: string;
    pinned?: boolean;
    readOnly?: boolean;
    onDelete?: (id: string) => Promise<void>;
    onEdit?: () => void;
    onTogglePin?: (id: string) => Promise<void>;
}

export function Card({
    title,
    link,
    type,
    id,
    pinned = false,
    readOnly = false,
    onDelete,
    onEdit,
    onTogglePin,
}: CardProps) {
    const twitterRef = useRef<HTMLDivElement>(null);
    const toast = useToast();
    const isHtml = link.trim().startsWith("<");
    const [showConfirm, setShowConfirm] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [pinning, setPinning] = useState(false);
    const [tweetFailed, setTweetFailed] = useState(false);

    useEffect(() => {
        if (type !== "twitter") return;
        const el = twitterRef.current;
        if (!el) return;

        let cancelled = false;

        const normalizeToTwitter = (raw: string): string => {
            try {
                const url = new URL(raw);
                const host = url.host.toLowerCase();
                if (host === "x.com" || host.endsWith(".x.com") || host === "mobile.twitter.com") {
                    url.hostname = "twitter.com";
                }
                return url.toString();
            } catch {
                return raw;
            }
        };

        const tweetUrl = normalizeToTwitter(link);

        const loadWidgets = () => {
            if (window.twttr?.widgets) return;
            if (document.getElementById("twitter-widgetjs")) return;
            const script = document.createElement("script");
            script.src = "https://platform.twitter.com/widgets.js";
            script.id = "twitter-widgetjs";
            script.async = true;
            script.charset = "utf-8";
            document.body.appendChild(script);
        };

        const enhance = () => {
            if (cancelled) return;
            if (window.twttr?.widgets) {
                window.twttr.widgets.load(el);
            } else {
                window.setTimeout(enhance, 150);
            }
        };

        const renderFallback = () => {
            if (cancelled) return;
            el.innerHTML =
                `<blockquote class="twitter-tweet" data-dnt="true">` +
                `<a href="${tweetUrl}"></a></blockquote>`;
            loadWidgets();
            enhance();
        };

        const fetchOembed = async () => {
            try {
                const oembedUrl =
                    "https://publish.twitter.com/oembed?url=" +
                    encodeURIComponent(tweetUrl) +
                    "&omit_script=true&dnt=true";
                const res = await fetch(oembedUrl);
                if (!res.ok) throw new Error("oembed failed");
                const data: { html: string } = await res.json();
                if (cancelled) return;
                el.innerHTML = data.html;
                loadWidgets();
                enhance();
            } catch {
                if (!cancelled) {
                    setTweetFailed(true);
                    renderFallback();
                }
            }
        };

        fetchOembed();

        return () => {
            cancelled = true;
        };
    }, [type, link]);

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await onDelete?.(id);
            toast("Note deleted", "success");
            setShowConfirm(false);
        } catch {
            toast("Could not delete this note", "error");
        } finally {
            setDeleting(false);
        }
    };

    const handleTogglePin = async () => {
        setPinning(true);
        try {
            await onTogglePin?.(id);
            toast(pinned ? "Note unpinned" : "Note pinned", "success");
        } catch {
            toast("Could not update pin", "error");
        } finally {
            setPinning(false);
        }
    };

    const cardTone = pinned ? "border-l-4 border-l-amber-400 bg-amber-50/40" : "";

    return (
        <div className={`flex h-[320px] w-full max-w-[22rem] flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${cardTone}`}>
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${typeStyles[type] ?? "bg-gray-100 text-gray-600"}`}>
                        {type}
                    </span>
                    <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-gray-900" title={title}>
                        {pinned && <Pin className="mr-1 inline h-3.5 w-3.5 -translate-y-px fill-amber-400 text-amber-500" />}
                        {title}
                    </h3>
                </div>

                <div className="flex shrink-0 items-center gap-0.5 text-gray-400">
                    <a
                        href={type === "tag" ? undefined : link}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-md p-1.5 transition-colors hover:bg-gray-100 hover:text-gray-700"
                        title="Open link"
                    >
                        <ExternalLink className="h-4 w-4" />
                    </a>
                    {!readOnly && (
                        <>
                            <button
                                onClick={onEdit}
                                className="rounded-md p-1.5 transition-colors hover:bg-gray-100 hover:text-gray-700"
                                title="Edit note"
                            >
                                <Pencil className="h-4 w-4" />
                            </button>
                            <button
                                onClick={handleTogglePin}
                                disabled={pinning}
                                className={`rounded-md p-1.5 transition-colors hover:bg-gray-100 disabled:opacity-50 ${pinned ? "text-amber-500" : "hover:text-gray-700"}`}
                                title={pinned ? "Unpin note" : "Pin note"}
                            >
                                <Pin className={`h-4 w-4 ${pinned ? "fill-amber-400" : ""}`} />
                            </button>
                            <button
                                onClick={() => setShowConfirm(true)}
                                className="rounded-md p-1.5 transition-colors hover:bg-red-50 hover:text-red-600"
                                title="Delete note"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="mt-3 flex-1 overflow-y-auto">
                {isHtml && type !== "twitter" ? (
                    <div dangerouslySetInnerHTML={{ __html: link }} />
                ) : type === "youtube" ? (
                    (() => {
                        const embed = getYouTubeEmbedUrl(link);
                        return embed ? (
                            <iframe
                                width="100%"
                                height="200"
                                src={embed}
                                title={title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="rounded-lg"
                            />
                        ) : (
                            <p className="mt-6 text-center text-sm text-gray-500">Invalid YouTube URL</p>
                        );
                    })()
                ) : type === "twitter" ? (
                    tweetFailed ? (
                        <a
                            href={link}
                            target="_blank"
                            rel="noreferrer"
                            className="flex h-full flex-col items-center justify-center gap-2 rounded-lg text-center"
                        >
                            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-900 text-xl font-bold text-white">
                                𝕏
                            </span>
                            <span className="text-sm font-medium text-gray-700">View this post on X</span>
                            <span className="line-clamp-2 break-all px-3 text-xs text-gray-400">{link}</span>
                        </a>
                    ) : (
                        <div ref={twitterRef} className="w-full" />
                    )
                ) : type === "tag" ? (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                        <Tags className="h-8 w-8 text-emerald-500" />
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
                            #{link}
                        </span>
                    </div>
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                        {type === "document" ? (
                            <FileText className="h-8 w-8 text-indigo-500" />
                        ) : (
                            <Link2 className="h-8 w-8 text-amber-500" />
                        )}
                        <p className="text-sm font-medium text-gray-700">{getHostname(link)}</p>
                        <p className="line-clamp-3 break-all px-2 text-xs text-gray-400">{link}</p>
                    </div>
                )}
            </div>

            {showConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 px-4">
                    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
                        <h3 className="text-lg font-semibold text-gray-900">Delete this note?</h3>
                        <p className="mt-1 text-sm text-gray-500">
                            “{title}” will be removed from your brain. This can’t be undone.
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                                disabled={deleting}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                                disabled={deleting}
                            >
                                {deleting ? "Deleting…" : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
