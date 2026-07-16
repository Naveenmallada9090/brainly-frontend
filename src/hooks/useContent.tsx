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
                setContents(response.data.content)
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

    useEffect(() => {
        refresh()
        const interval = setInterval(() => {
            refresh()
        }, 10 * 1000)

        return () => {
            clearInterval(interval);
        }
    }, [])

    return {contents, refresh, deleteContent};
}