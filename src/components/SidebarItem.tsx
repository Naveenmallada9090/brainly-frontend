import type { ReactElement } from "react";

export function SidebarItem({text, icon, badge, active, onClick}: {
    text: string;
    icon: ReactElement;
    badge?: number;
    active?: boolean;
    onClick?: () => void;
}) {
    return (
        <div 
            onClick={onClick}
            className={`flex text-gray-700 py-2 cursor-pointer rounded max-w-48 pl-4 transition-all duration-150 ${active ? 'bg-purple-100 text-purple-700 font-medium' : 'hover:bg-gray-200'}`}>
            <div className="pr-2">
                {icon}
            </div>
            <div className="flex items-center space-x-2">
                <div>{text}</div>
                {badge !== undefined && badge !== null && (
                    <span className="flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-600">
                        {badge}
                    </span>
                )}
            </div>
        </div>
    );
}