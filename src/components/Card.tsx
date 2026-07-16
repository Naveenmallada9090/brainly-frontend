import { ShareIcon } from "../icons/ShareIcon";
import { Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function getYouTubeId(url: string): string | null {
    const patterns = [
        /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/v\/|youtu\.be\/|youtube\.com\/shorts\/)([^#\&\?\n]+)/,
        /youtube\.com\/watch\?.*v=([^#\&\?\n]+)/
    ];
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) return match[1];
    }
    return null;
}

function getYouTubeEmbedUrl(url: string): string | null {
    const id = getYouTubeId(url);
    if (id) return `https://www.youtube.com/embed/${id}`;
    return null;
}

interface CardProps {
    title: string;
    link: string;
    type: "twitter" | "youtube";
    id: string;
    onDelete?: (id: string) => Promise<void>;
}

export function Card({title, link, type, id, onDelete}: CardProps) {
    const twitterRef = useRef<HTMLDivElement>(null);
    const isHtml = link.trim().startsWith("<");
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => {
                onDelete?.(id);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [success, id, onDelete]);

    const handleDelete = async () => {
        setLoading(true);
        setError(null);
        try {
            await onDelete?.(id);
            setSuccess("Content deleted successfully");
            setShowConfirm(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to delete content");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (type !== "twitter") return;
        const el = twitterRef.current;
        if (!el) return;

        const html = isHtml
            ? link
            : `<blockquote class="twitter-tweet"><a href="${link.replace("x.com", "twitter.com")}"></a></blockquote>`;

        const renderTweet = () => {
            // @ts-ignore - injected by widgets.js
            if (window.twttr && window.twttr.widgets) {
                el.innerHTML = html;
                // @ts-ignore
                window.twttr.widgets.load(el);
            }
        };

        // @ts-ignore
        if (window.twttr && window.twttr.widgets) {
            renderTweet();
            return;
        }

        if (!document.getElementById("twitter-widgetjs")) {
            const script = document.createElement("script");
            script.src = "https://platform.twitter.com/widgets.js";
            script.id = "twitter-widgetjs";
            script.async = true;
            script.onload = renderTweet;
            document.head.appendChild(script);
        } else {
            const poll = setInterval(() => {
                // @ts-ignore
                if (window.twttr && window.twttr.widgets) {
                    clearInterval(poll);
                    renderTweet();
                }
            }, 100);
            setTimeout(() => clearInterval(poll), 5000);
        }
    }, [type, isHtml, link]);

    return (
        <div>
            <div className="p-4 bg-white rounded-md border-gray-200 max-w-72 border min-h-48 min-w-72">
                <div className="flex justify-between">
                    <div className="flex items-center text-md">
                        <div className="text-gray-500 pr-2">
                            <ShareIcon />
                        </div>
                        {title}
                    </div>
                    <div className="flex items-center">
                        <div className="pr-2 text-gray-500">
                            <a href={link} target="_blank">
                                <ShareIcon />
                            </a>
                        </div>
                        <div className="text-gray-500">
                            <ShareIcon />
                        </div>
                        <button
                            onClick={() => setShowConfirm(true)}
                            className="text-gray-400 hover:text-red-500 ml-1"
                            type="button"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                </div>

                <div className="pt-4">
                    {isHtml && type === "youtube" ? (
                        <div className="relative w-full aspect-video overflow-hidden rounded">
                            <div
                                className="absolute inset-0 [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:!w-full [&_iframe]:!h-full"
                                dangerouslySetInnerHTML={{ __html: link }}
                            />
                        </div>
                    ) : type === "youtube" ? (
                        <div className="relative w-full aspect-video overflow-hidden rounded">
                            <iframe
                                className="absolute inset-0 w-full h-full"
                                src={getYouTubeEmbedUrl(link) || link}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                            />
                        </div>
                    ) : (
                        <div
                            ref={twitterRef}
                            className="w-full max-h-80 overflow-y-auto overflow-hidden rounded [&_iframe]:!w-full"
                        />
                    )}
                </div>

                {success && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg">
                        {success}
                    </div>
                )}

                {error && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
                        {error}
                    </div>
                )}

                {showConfirm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                        <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                Are you sure you want to delete this content?
                            </h3>
                            <p className="text-sm text-gray-500 mb-6">
                                This action cannot be undone.
                            </p>
                            <div className="flex justify-end gap-3">
                                <button
                                    onClick={() => setShowConfirm(false)}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                                    disabled={loading}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
                                    disabled={loading}
                                >
                                    {loading ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
