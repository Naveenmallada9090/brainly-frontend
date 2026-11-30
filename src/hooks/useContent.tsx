import { useCallback, useEffect, useState } from "react";
import { api, getErrorMessage } from "../lib/api";
import type { ContentItem } from "../lib/types";

interface UpdatePayload {
    title: string;
    link: string;
    type: string;
}

export function useContent() {
    const [contents, setContents] = useState<ContentItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const response = await api.get<{ content: ContentItem[] }>("/api/v1/content");
            setContents(response.data.content);
            setError(null);
        } catch (err) {
            if (!silent) {
                setError(getErrorMessage(err, "Could not load your notes"));
            }
        } finally {
            if (!silent) setLoading(false);
        }
    }, []);

    useEffect(() => {
        // Fetching on mount and polling is the intended behaviour here.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        refresh();
        const interval = window.setInterval(() => refresh(true), 15000);
        return () => window.clearInterval(interval);
    }, [refresh]);

    const deleteContent = async (id: string) => {
        await api.delete("/api/v1/content", { data: { contentId: id } });
        setContents((prev) => prev.filter((item) => item._id !== id));
    };

    const togglePin = async (id: string) => {
        const item = contents.find((entry) => entry._id === id);
        if (!item) return;

        const newPinned = !(item.pinned ?? false);
        setContents((prev) =>
            prev.map((entry) => (entry._id === id ? { ...entry, pinned: newPinned } : entry))
        );

        try {
            await api.patch(`/api/v1/content/${id}`, { pinned: newPinned });
        } catch (err) {
            // Roll back the optimistic update so the UI never lies to the user.
            setContents((prev) =>
                prev.map((entry) => (entry._id === id ? { ...entry, pinned: item.pinned } : entry))
            );
            throw err;
        }
    };

    const updateContent = async (id: string, data: UpdatePayload) => {
        const response = await api.patch<{ content: ContentItem }>(`/api/v1/content/${id}`, data);
        setContents((prev) =>
            prev.map((entry) => (entry._id === id ? { ...entry, ...response.data.content } : entry))
        );
    };

    return {
        contents,
        loading,
        error,
        refresh,
        deleteContent,
        togglePin,
        updateContent,
    };
}
