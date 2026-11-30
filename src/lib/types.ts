export type ContentType = "youtube" | "twitter" | "document" | "link" | "tag";

export interface ContentItem {
    _id: string;
    title: string;
    link: string;
    type: string;
    pinned?: boolean;
    userId?: { username?: string } | string;
}

export interface SharedBrainData {
    username: string;
    content: ContentItem[];
}
