import axios from "axios";
import { useEffect, useState } from "react";
import { BACKEND_URL } from "../config";

export function useContent() {
    const [contents, setContents] = useState<any[]>([]);

    function refresh() {
        axios.get(`${BACKEND_URL}/api/v1/content`, {
            headers: {
                "Authorization": localStorage.getItem("token")
            }
        })
            .then((response) => {
                console.log("Fetched content:", response.data.content);
                // Ensure each item has a pinned boolean (default false)
                const contentWithPinned = response.data.content.map((item: any) => ({
                    ...item,
                    pinned: item.pinned ?? false
                }));
                setContents(contentWithPinned);
            })
            .catch(error => {
                console.error("Error fetching content:", error);
            })
    }

    const deleteContent = async (id: string) => {
        const token = localStorage.getItem("token");
        await axios.delete(`${BACKEND_URL}/api/v1/content`, {
            data: { contentId: id },
            headers: { Authorization: token }
        });
        setContents(prev => prev.filter(c => c._id !== id));
    };

    const togglePin = async (id: string) => {
        const item = contents.find(c => c._id === id);
        if (!item) return;
        const newPinned = !(item.pinned ?? false);
        // Optimistic update
        setContents(prev => prev.map(c => 
            c._id === id ? { ...c, pinned: newPinned } : c
        ));
        try {
            await axios.patch(`${BACKEND_URL}/api/v1/content/${id}`, { pinned: newPinned }, {
                headers: { "Authorization": localStorage.getItem("token") }
            });
        } catch (err) {
            // If backend fails, we keep the optimistic update (UI stays consistent)
            console.warn("Failed to persist pin state to backend", err);
            // Optionally revert:
            // setContents(prev => prev.map(c => 
            //   c._id === id ? { ...c, pinned: !newPinned } : c
            // ));
        }
    };

    const updateContent = async (id: string, data: {title: string; link: string; type: string}) => {
        const item = contents.find(c => c._id === id);
        if (!item) return;
        // Optimistic update
        setContents(prev => prev.map(c => 
            c._id === id ? { ...c, ...data } : c
        ));
        try {
            const token = localStorage.getItem("token");
            await axios.patch(`${BACKEND_URL}/api/v1/content/${id}`, data, {
                headers: { Authorization: token }
            });
        } catch (err) {
            // Rollback on error
            setContents(prev => prev.map(c => 
                c._id === id ? { ...item } : c
            ));
            console.warn("Failed to update content", err);
            throw err;
        }
    };

    useEffect(() => {
        refresh()
        const interval = setInterval(() => {
            refresh()
        }, 10 * 1000)

        return () => {
            clearInterval(interval);
        }
    }, [])

    return {contents, refresh, deleteContent, togglePin, updateContent};
}