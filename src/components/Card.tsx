import { ShareIcon } from "../icons/ShareIcon";
import { Trash2, Pin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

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
    type: string; // Accept any type string
    id: string;
    pinned?: boolean;
    onDelete?: (id: string) => Promise<void>;
    onTogglePin?: (id: string) => Promise<void>;
}

export function Card({title, link, type, id, pinned = false, onDelete, onTogglePin}: CardProps) {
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

    const handleTogglePin = async () => {
        await onTogglePin?.(id);
    };

    // Twitter/X embed via blockquote + widgets.js with cards visible for media
    useEffect(() => {
        if (type !== "twitter") return;
        const el = twitterRef.current;
        if (!el) return;

        const normalizedLink = link.replace("x.com", "twitter.com");

        const renderTweet = () => {
            // Clear the element
            el.innerHTML = "";
            // Create blockquote
            const blockquote = document.createElement("blockquote");
            blockquote.className = "twitter-tweet";
            blockquote.setAttribute("data-cards", "visible");
            blockquote.setAttribute("data-dnt", "true");
            // Create anchor
            const anchor = document.createElement("a");
            // Normalize URL: ensure twitter.com hostname, remove query parameters? Keep as is.
            let url = normalizedLink;
            // Ensure we use https://twitter.com
            try {
                const urlObj = new URL(url);
                // Normalize host
                if (urlObj.host.includes('twitter.com') || urlObj.host.includes('x.com') || urlObj.host.includes('mobile.twitter.com')) {
                    urlObj.hostname = 'twitter.com';
                    // Optionally remove query parameters that might interfere (optional)
                    // urlObj.search = '';
                    url = urlObj.toString();
                }
            } catch (_) {
                // If URL invalid, keep original
            }
            anchor.href = url;
            blockquote.appendChild(anchor);
            // Append blockquote to the element
            el.appendChild(blockquote);
            // Load the widget
            if (window.twttr && window.twttr.widgets) {
                window.twttr.widgets.load(el);
            } else {
                // Fallback link
                el.innerHTML = `<a href="${url}" target="_blank" rel="noopener noreferrer">View tweet</a>`;
            }
        };

        const loadTwitterWidgets = (callback: () => void) => {
            if (window.twttr && window.twttr.widgets) {
                callback();
                return;
            }
            const existingScript = document.getElementById("twitter-widgetjs");
            if (!existingScript) {
                const script = document.createElement("script");
                script.src = "https://platform.twitter.com/widgets.js";
                script.id = "twitter-widgetjs";
                script.async = true;
                script.charset = "utf-8";
                script.onload = () => {
                    const waitAndRender = () => {
                        if (window.twttr && window.twttr.widgets) {
                            callback();
                        } else {
                            setTimeout(waitAndRender, 100);
                        }
                    };
                    setTimeout(waitAndRender, 100);
                };
                document.body.appendChild(script);
            } else {
                const waitAndRender = () => {
                    if (window.twttr && window.twttr.widgets) {
                        callback();
                    } else {
                        setTimeout(waitAndRender, 100);
                    }
                };
                setTimeout(waitAndRender, 100);
            }
        };

        loadTwitterWidgets(renderTweet);
    }, [type, link]);

    const cardBaseClasses = "p-4 bg-white rounded-md border-gray-200 max-w-72 border";
    const pinnedClasses = pinned ? "border-l-4 border-yellow-400 bg-yellow-50" : "";

    return (
        <div>
            {/* Fixed height card with scrollable content */}
            <div className={`${cardBaseClasses} ${pinnedClasses} relative flex flex-col h-[380px]`}>
                {/* Header */}
                <div className="flex items-center text-md">
                    <div className="text-gray-500 pr-2">
                        <ShareIcon />
                    </div>
                    {title}
                </div>
                {/* Action buttons (absolutely positioned) */}
                <div className="absolute top-2 right-2 flex space-x-1">
                    <a href={link} target="_blank" className="p-1 rounded hover:bg-gray-100">
                        <ShareIcon />
                    </a>
                    <button className="p-1 rounded hover:bg-gray-100">
                        <ShareIcon />
                    </button>
                    <button onClick={handleTogglePin} className="p-1 rounded hover:bg-gray-100">
                        <Pin size={18} />
                    </button>
                    <button onClick={() => setShowConfirm(true)} className="p-1 rounded hover:bg-gray-100">
                        <Trash2 size={18} />
                    </button>
                </div>
                {/* Scrollable content area */}
                <div className="pt-4 flex-1 overflow-y-auto">
                    {/* Render based on type */}
                    {isHtml ? (
                        // Raw HTML embed (e.g., embedded tweet or custom HTML)
                        <div className="mt-4" dangerouslySetInnerHTML={{ __html: link }} />
                    ) : type === "youtube" ? (
                        // YouTube embed
                        <>
                            {(() => {
                                const youtubeEmbedUrl = getYouTubeEmbedUrl(link);
                                return youtubeEmbedUrl ? (
                                <div className="mt-4">
                                    <iframe
                                        width="100%"
                                        height="200"
                                        src={youtubeEmbedUrl}
                                        title="YouTube video"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            ) : (
                                <div className="mt-4 text-center text-gray-500">
                                    Invalid YouTube URL
                                </div>
                                );
                            })()}
                        </>
                    ) : type === "twitter" ? (
                        // Twitter widget container - we use a ref to persist the DOM element
                        <div ref={twitterRef} className="mt-4 w-full" />
                    ) : (
                        // Fallback for other types (document, link, tag, etc.)
                        <div className="mt-4 text-center text-gray-400">
                            {/* Generic attachment icon */}
                            <div className="text-3xl mb-2">
                                {type === "document" ? (
                                    <div>📄</div>
                                ) : type === "link" ? (
                                    <div>🔗</div>
                                ) : type === "tag" ? (
                                    <div>🏷️</div>
                                ) : (
                                    <div>📎</div>
                                )}
                            </div>
                            <div className="whitespace-pre-wrap break-all text-sm">{link}</div>
                        </div>
                    )}
                    {/* Status messages (success, error, confirm) */}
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
        </div>
    );
}