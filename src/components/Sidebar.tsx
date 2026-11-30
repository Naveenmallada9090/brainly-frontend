import { FileText, Folder, Link2, LogOut, Tags, X } from "lucide-react";
import { Logo } from "../icons/Logo";
import { TwitterIcon } from "../icons/TwitterIcon";
import { YoutubeIcon } from "../icons/YoutubeIcon";
import { SidebarItem } from "./SidebarItem";

export type FilterType = "all" | "twitter" | "youtube" | "document" | "link" | "tag";

interface SidebarProps {
    allCount: number;
    twitterCount: number;
    youtubeCount: number;
    docsCount: number;
    linksCount: number;
    tagsCount: number;
    activeFilter: FilterType;
    onFilterSelect: (filter: FilterType) => void;
    username: string;
    onLogout: () => void;
    open: boolean;
    onClose: () => void;
}

export function Sidebar({
    allCount,
    twitterCount,
    youtubeCount,
    docsCount,
    linksCount,
    tagsCount,
    activeFilter,
    onFilterSelect,
    username,
    onLogout,
    open,
    onClose,
}: SidebarProps) {
    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 z-40 bg-gray-900/40 md:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col border-r border-gray-200 bg-white transition-transform duration-200 md:translate-x-0 ${
                    open ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex items-center justify-between px-6 pt-7">
                    <div className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-gray-900">
                        <span className="text-purple-600">
                            <Logo />
                        </span>
                        Brainly
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 md:hidden"
                        aria-label="Close menu"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className="mt-8 flex-1 space-y-1 overflow-y-auto px-4">
                    <SidebarItem text="All Notes" icon={<Folder size={22} />} badge={allCount} active={activeFilter === "all"} onClick={() => onFilterSelect("all")} />
                    <SidebarItem text="Twitter" icon={<TwitterIcon />} badge={twitterCount} active={activeFilter === "twitter"} onClick={() => onFilterSelect("twitter")} />
                    <SidebarItem text="YouTube" icon={<YoutubeIcon />} badge={youtubeCount} active={activeFilter === "youtube"} onClick={() => onFilterSelect("youtube")} />
                    <SidebarItem text="Documents" icon={<FileText size={22} />} badge={docsCount} active={activeFilter === "document"} onClick={() => onFilterSelect("document")} />
                    <SidebarItem text="Links" icon={<Link2 size={22} />} badge={linksCount} active={activeFilter === "link"} onClick={() => onFilterSelect("link")} />
                    <SidebarItem text="Tags" icon={<Tags size={22} />} badge={tagsCount} active={activeFilter === "tag"} onClick={() => onFilterSelect("tag")} />
                </nav>

                <div className="border-t border-gray-200 p-4">
                    <div className="flex items-center gap-3 rounded-xl px-2 py-2">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-semibold text-purple-700">
                            {username.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-gray-900">{username}</p>
                            <p className="text-xs text-gray-500">Signed in</p>
                        </div>
                        <button
                            onClick={onLogout}
                            className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                            title="Sign out"
                            aria-label="Sign out"
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
}
