import { useState } from "react";
import { CrossIcon } from "../icons/CrossIcon";
import { PlusIcon } from "../icons/PlusIcon";
import { YoutubeIcon } from "../icons/YoutubeIcon";
import { TwitterIcon } from "../icons/TwitterIcon";
import { FileText, Link2, Loader2, Tags } from "lucide-react";
import { api, getErrorMessage } from "../lib/api";
import type { ContentItem, ContentType } from "../lib/types";
import { useToast } from "./Toast";

const typeOptions: { value: ContentType; label: string; icon: React.ReactNode }[] = [
    { value: "youtube", label: "YouTube", icon: <YoutubeIcon /> },
    { value: "twitter", label: "Twitter", icon: <TwitterIcon /> },
    { value: "document", label: "Document", icon: <FileText className="h-4 w-4" /> },
    { value: "link", label: "Link", icon: <Link2 className="h-4 w-4" /> },
    { value: "tag", label: "Tag", icon: <Tags className="h-4 w-4" /> },
];

function extractTwitterUrl(input: string): string | null {
    const value = input.trim();

    if (value.toLowerCase().startsWith("<blockquote")) {
        const hrefMatch = value.match(/<a[^>]+href=["']([^"']+)["']/i);
        if (hrefMatch && hrefMatch[1]) {
            const href = hrefMatch[1].trim();
            return extractTwitterUrl(href) ?? href;
        }
        return null;
    }

    let url: URL;
    try {
        url = new URL(value);
    } catch {
        return null;
    }
    const host = url.host.toLowerCase();
    if (
        host === "twitter.com" ||
        host === "x.com" ||
        host.endsWith(".twitter.com") ||
        host.endsWith(".x.com") ||
        host === "mobile.twitter.com"
    ) {
        url.hostname = "twitter.com";
    }
    const isTweetPath = /\/(?:i\/web\/)?status\/\d+/.test(url.pathname);
    if (!isTweetPath) return null;
    return url.toString();
}

interface CreateContentModalProps {
    open: boolean;
    onClose: () => void;
    onSaved: () => void;
    editing?: ContentItem | null;
}

export function CreateContentModal(props: CreateContentModalProps) {
    if (!props.open) return null;

    // Remounting the form whenever the target changes resets it to the right
    // defaults without syncing props into state inside an effect.
    return (
        <ContentForm
            key={props.editing?._id ?? "new"}
            editing={props.editing}
            onClose={props.onClose}
            onSaved={props.onSaved}
        />
    );
}

function ContentForm({
    editing,
    onClose,
    onSaved,
}: {
    editing?: ContentItem | null;
    onClose: () => void;
    onSaved: () => void;
}) {
    const toast = useToast();
    const [title, setTitle] = useState(editing?.title ?? "");
    const [link, setLink] = useState(editing?.link ?? "");
    const [type, setType] = useState<ContentType>((editing?.type as ContentType) ?? "youtube");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const isEditing = Boolean(editing);

    const handleSave = async () => {
        const trimmedTitle = title.trim();
        const trimmedLink = link.trim();

        if (!trimmedTitle || !trimmedLink) {
            setError("Title and link are required");
            return;
        }

        let finalLink = trimmedLink;
        if (type === "twitter") {
            const extracted = extractTwitterUrl(trimmedLink);
            if (!extracted) {
                setError("Please enter a valid Twitter/X post URL or embed code");
                return;
            }
            finalLink = extracted;
        }

        setLoading(true);
        setError(null);
        try {
            if (editing) {
                await api.patch(`/api/v1/content/${editing._id}`, {
                    title: trimmedTitle,
                    link: finalLink,
                    type,
                });
                toast("Note updated", "success");
            } else {
                await api.post("/api/v1/content", {
                    title: trimmedTitle,
                    link: finalLink,
                    type,
                });
                toast("Note added", "success");
            }
            onSaved();
            onClose();
        } catch (err) {
            setError(getErrorMessage(err, "Could not save this note"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div
                className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm"
                onClick={onClose}
            />
            <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
                <div className="flex items-start justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                            {isEditing ? "Edit note" : "Add to your brain"}
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            {isEditing
                                ? "Update the details and save your changes."
                                : "Save a video, tweet, document, link or tag."}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                        aria-label="Close"
                    >
                        <CrossIcon />
                    </button>
                </div>

                <form
                    className="mt-5 space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        handleSave();
                    }}
                >
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="content-title">
                            Title
                        </label>
                        <input
                            id="content-title"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            placeholder="e.g. Event loop explained"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                            autoFocus
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="content-link">
                            {type === "tag" ? "Tag name" : "Link"}
                        </label>
                        <input
                            id="content-link"
                            value={link}
                            onChange={(event) => setLink(event.target.value)}
                            placeholder={
                                type === "tag"
                                    ? "javascript"
                                    : type === "twitter"
                                        ? "https://x.com/user/status/..."
                                        : "https://..."
                            }
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                        />
                    </div>

                    <div>
                        <span className="mb-2 block text-sm font-medium text-gray-700">Type</span>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                            {typeOptions.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => setType(option.value)}
                                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                                        type === option.value
                                            ? "border-purple-500 bg-purple-50 text-purple-700 ring-1 ring-purple-500"
                                            : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                                    }`}
                                >
                                    {option.icon}
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && (
                        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-700 disabled:opacity-60"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : isEditing ? null : <PlusIcon />}
                            {loading ? "Saving…" : isEditing ? "Save changes" : "Add note"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
