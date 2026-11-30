import type { ReactElement } from "react";

export function SidebarItem({ text, icon, badge, active, onClick }: {
    text: string;
    icon: ReactElement;
    badge?: number;
    active?: boolean;
    onClick?: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                active
                    ? "bg-purple-50 font-semibold text-purple-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`}
        >
            <span className={active ? "text-purple-600" : "text-gray-500"}>{icon}</span>
            <span className="flex-1 truncate">{text}</span>
            {badge !== undefined && badge !== null && (
                <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        active ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-500"
                    }`}
                >
                    {badge}
                </span>
            )}
        </button>
    );
}
