import { useRef, useState } from "react";
import { CrossIcon } from "../icons/CrossIcon";
import { PlusIcon } from "../icons/PlusIcon";
import { Button } from "./Button";
import { YoutubeIcon } from "../icons/YoutubeIcon";
import { TwitterIcon } from "../icons/TwitterIcon";
import { FileText, Link2, Tags } from "lucide-react";
import { BACKEND_URL } from "../config";
import axios from "axios";

const ContentType = {
  Youtube: "youtube",
  Twitter: "twitter",
  Document: "document",
  Link: "link",
  Tag: "tag"
} as const;

type ContentType = typeof ContentType[keyof typeof ContentType];

// Extract a Tweet URL from either a plain Twitter/X link or the official
// embed HTML (blockquote + script widgets.js). This lets users paste either
// form while we always store just the canonical tweet URL, so the post is
// rendered through the same Twitter embed component with media visible.
function extractTwitterUrl(input: string): string | null {
  const value = input.trim();

  // Official embed code pasted? Pull the tweet URL from the blockquote anchor.
  if (value.toLowerCase().startsWith("<blockquote")) {
    const hrefMatch = value.match(/<a[^>]+href=["']([^"']+)["']/i);
    if (hrefMatch && hrefMatch[1]) {
      const href = hrefMatch[1].trim();
      // Recurse in case the extracted href is itself an embed snippet.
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
  if (host === "twitter.com" || host === "x.com" || host.endsWith(".twitter.com") || host.endsWith(".x.com") || host === "mobile.twitter.com") {
    url.hostname = "twitter.com";
  }
  const isTweetPath = /\/(?:i\/web\/)?status\/\d+/.test(url.pathname);
  if (!isTweetPath) return null;
  return url.toString();
}

export function CreateContentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleRef = useRef<HTMLInputElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<ContentType>(ContentType.Youtube);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSave = async () => {
    const title = titleRef.current?.value.trim();
    const rawLink = linkRef.current?.value.trim();
    if (!title || !rawLink) {
      setError("Title and link are required");
      return;
    }

    let link = rawLink;
    if (type === ContentType.Twitter) {
      const extracted = extractTwitterUrl(rawLink);
      if (!extracted) {
        setError("Please enter a valid Twitter/X post URL or embed code");
        return;
      }
      link = extracted;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await axios.post(`${BACKEND_URL}/api/v1/content`, {
        link,
        title,
        type
      }, {
        headers: {
          "Authorization": localStorage.getItem("token")
        }
      });
      setSuccess("Content added successfully");
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
    {open && (
      <>
        {/* Overlay - covers entire screen, semi-white, closes modal on click */}
        <div className="fixed inset-0 bg-white/95" onClick={onClose}></div>
        {/* Modal container - centered, above overlay */}
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="relative p-4 w-full max-w-md mx-auto bg-white opacity-100 rounded-lg shadow-xl pointer-events-auto">
            <div className="flex justify-between items-start">
              <h2 className="text-xl font-bold">Add Content</h2>
              <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                <CrossIcon />
              </button>
            </div>
            <div>
              <input
                ref={titleRef}
                placeholder="Title"
                className="mb-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <input
                ref={linkRef}
                placeholder="Link"
                className="mb-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <h1 className="mb-2">Type</h1>
              <div className="flex gap-1 justify-center pb-2">
                {[ContentType.Youtube, ContentType.Twitter, ContentType.Document, ContentType.Link, ContentType.Tag].map((value) => (
                  <button
                    key={value}
                    onClick={() => setType(value)}
                    className={`px-3 py-1 rounded ${type === value ? "bg-purple-600 text-white" : "bg-purple-200 text-purple-600"} text-sm`}
                  >
                    {value.charAt(0).toUpperCase() + value.slice(1)}
                    {/* Icon */}
                    <span className="ml-2 h-4 w-4 flex items-center justify-center">
                      {value === ContentType.Youtube && <YoutubeIcon />}
                      {value === ContentType.Twitter && <TwitterIcon />}
                      {value === ContentType.Document && <FileText className="h-4 w-4" />}
                      {value === ContentType.Link && <Link2 className="h-4 w-4" />}
                      {value === ContentType.Tag && <Tags className="h-4 w-4" />}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-center mt-4">
              <Button
                onClick={handleSave}
                variant="primary"
                text="Add"
                startIcon={<PlusIcon />}
                loading={loading}
              />
            </div>
            {error && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
                {error}
              </div>
            )}
            {success && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg">
                {success}
              </div>
            )}
          </div>
        </div>
      </>
    )}
  </div>
  );
}