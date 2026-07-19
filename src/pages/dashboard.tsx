import { useEffect, useState } from "react"
import { Button } from "../components/Button"
import { Card } from "../components/Card"
import { CreateContentModal } from "../components/CreateContentModal"
import { PlusIcon } from "../icons/PlusIcon"
import { ShareIcon } from "../icons/ShareIcon"
import { Sidebar } from "../components/Sidebar"
import { CrossIcon } from "../icons/CrossIcon"
import { SearchIcon } from "lucide-react"
import { useContent } from "../hooks/useContent"
import { BACKEND_URL } from "../config"
import axios from "axios"

type FilterType = "all" | "twitter" | "youtube" | "document" | "link" | "tag";

export function Dashboard() {
  const [modalOpen, setModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<FilterType>("all");
  const {contents, refresh, deleteContent, togglePin} = useContent();

  // Compute counts for each type
  const allCount = contents.length;
  const twitterCount = contents.filter(c => c.type === "twitter").length;
  const youtubeCount = contents.filter(c => c.type === "youtube").length;
  const docsCount = contents.filter(c => c.type === "document").length;
  const linksCount = contents.filter(c => c.type === "link").length;
  const tagsCount = contents.filter(c => c.type === "tag").length;

  useEffect(() => {
    refresh();
  }, [modalOpen])

  // Clear copy message after 2 seconds
  useEffect(() => {
    if (copyMessage) {
      const timer = setTimeout(() => {
        setCopyMessage(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [copyMessage]);

  const handleShareClick = async () => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/v1/brain/share`, {
        share: true
      }, {
        headers: {
          "Authorization": localStorage.getItem("token")
        }
      });
      const url = `http://localhost:5173/share/${response.data.hash}`;
      setShareUrl(url);
      setShareModalOpen(true);
      setCopyMessage(null);
    } catch (err) {
      alert('Failed to generate share link');
    }
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyMessage('Link copied to clipboard!');
    } catch (err) {
      setCopyMessage('Failed to copy link');
    }
  };

  // Filter and sort contents
  const filteredAndSorted = [...contents]
    .filter(item => {
      const term = searchTerm.toLowerCase();
      const matchesSearch = (
        (item.title?.toLowerCase().includes(term) ?? false) ||
        (item.link?.toLowerCase().includes(term) ?? false) ||
        (item.type?.toLowerCase().includes(term) ?? false)
      );
      const matchesFilter = selectedFilter === "all" || item.type === selectedFilter;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      const aPinned = a.pinned ? 1 : 0;
      const bPinned = b.pinned ? 1 : 0;
      return bPinned - aPinned; // pinned first
    });

  const getFilterTitle = (filter: FilterType): string => {
    switch (filter) {
      case "all": return "All Notes";
      case "twitter": return "Twitter";
      case "youtube": return "Youtube";
      case "document": return "Documents";
      case "link": return "Links";
      case "tag": return "Tags";
      default: return "All Notes";
    }
  };

  const getFilterDescription = (filter: FilterType): string => {
    switch (filter) {
      case "all": return "Manage and organize all your saved content.";
      case "twitter": return "View and manage your saved Twitter content.";
      case "youtube": return "View and manage your saved YouTube content.";
      case "document": return "View and manage your saved documents.";
      case "link": return "View and manage your saved links.";
      case "tag": return "View and manage your saved tags.";
      default: return "Manage and organize all your saved content.";
    }
  };

  return <div>
    <Sidebar 
      allCount={allCount} 
      twitterCount={twitterCount}
      youtubeCount={youtubeCount}
      docsCount={docsCount}
      linksCount={linksCount}
      tagsCount={tagsCount}
      activeFilter={selectedFilter}
      onFilterSelect={setSelectedFilter}
    />
    <div className="p-4 ml-72 min-h-screen bg-gray-100 border-2">
      <CreateContentModal open={modalOpen} onClose={() => {
        setModalOpen(false);
      }} />
      <div className="flex justify-end gap-4 mb-4">
        <Button onClick={() => {
          setModalOpen(true)
        }} variant="primary" text="Add content" startIcon={<PlusIcon />}></Button>
        <Button onClick={handleShareClick} variant="secondary" text="Share brain" startIcon={<ShareIcon />}></Button>
      </div>

      <div className="mb-4">
        <h1 className="text-4xl font-bold text-gray-800">{getFilterTitle(selectedFilter)}</h1>
        <p className="mt-1 text-lg text-gray-600">{getFilterDescription(selectedFilter)}</p>
        
        {/* Search bar */}
        <div className="relative mb-2">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <SearchIcon className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search your notes..."
            className="pl-10 pr-4 py-2 w-64 max-w-xs border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      <div className="flex gap-4 flex-wrap">
        {filteredAndSorted.length === 0 ? (
          <p className="col-span-full text-center text-gray-500 mt-8">
            No matching notes found.
          </p>
        ) : (
          filteredAndSorted.map(({_id, type, link, title, pinned}) => <Card 
              key={_id}
              id={_id}
              type={type}
              link={link}
              title={title}
              pinned={pinned}
              onDelete={deleteContent}
              onTogglePin={togglePin}
          />)
        )}
      </div>

      {/* Share Brain Modal */}
      {shareModalOpen && (
        <div>
          <div className="w-screen h-screen bg-slate-500 fixed top-0 left-0 opacity-60 flex justify-center">
          </div>
          <div className="w-screen h-screen fixed top-0 left-0 flex justify-center items-center">
            <div className="bg-white opacity-100 p-6 rounded w-full max-w-md shadow-xl">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold">Share Your Second Brain</h2>
                <button onClick={() => setShareModalOpen(false)} className="text-gray-500 hover:text-gray-700">
                  <CrossIcon />
                </button>
              </div>
              <div className="mt-4">
                {shareUrl ? (
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      value={shareUrl}
                      readOnly
                      className="flex-1 p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button onClick={handleCopy} className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors">
                      Copy Link
                    </button>
                  </div>
                ) : (
                  <p className="text-center text-gray-500">Generating link...</p>
                )}
              </div>
              {copyMessage && (
                <p className="mt-3 text-center text-green-600 font-medium">
                  {copyMessage}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
}