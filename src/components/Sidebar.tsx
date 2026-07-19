import { Logo } from "../icons/Logo";
import { TwitterIcon } from "../icons/TwitterIcon";
import { YoutubeIcon } from "../icons/YoutubeIcon";
import { SidebarItem } from "./SidebarItem";
import { FileText, Link2, Tags, Folder } from "lucide-react";

type FilterType = "all" | "twitter" | "youtube" | "document" | "link" | "tag";

interface SidebarProps {
  allCount: number;
  twitterCount: number;
  youtubeCount: number;
  docsCount: number;
  linksCount: number;
  tagsCount: number;
  activeFilter: FilterType;
  onFilterSelect: (filter: FilterType) => void;
}

export function Sidebar({ allCount, twitterCount, youtubeCount, docsCount, linksCount, tagsCount, activeFilter, onFilterSelect }: SidebarProps) {
  return (
    <div className="h-screen bg-white border-r w-72 fixed left-0 top-0 pl-6">
      <div className="flex text-2xl pt-8 items-center">
        <div className="pr-2 text-purple-600">
          <Logo />
        </div>
        Brainly
      </div>
      <div className="pt-8 pl-4">
        <SidebarItem text="All Notes" icon={<Folder size={25} />} badge={allCount} active={activeFilter === "all"} onClick={() => onFilterSelect("all")} />
        <SidebarItem text="Twitter" icon={<TwitterIcon />} badge={twitterCount} active={activeFilter === "twitter"} onClick={() => onFilterSelect("twitter")} />
        <SidebarItem text="Youtube" icon={<YoutubeIcon />} badge={youtubeCount} active={activeFilter === "youtube"} onClick={() => onFilterSelect("youtube")} />
        <SidebarItem text="Documents" icon={<FileText size={25} />} badge={docsCount} active={activeFilter === "document"} onClick={() => onFilterSelect("document")} />
        <SidebarItem text="Links" icon={<Link2 size={25} />} badge={linksCount} active={activeFilter === "link"} onClick={() => onFilterSelect("link")} />
        <SidebarItem text="Tags" icon={<Tags size={25} />} badge={tagsCount} active={activeFilter === "tag"} onClick={() => onFilterSelect("tag")} />
      </div>
    </div>
  );
}