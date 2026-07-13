import { ShareIcon } from "../icons/ShareIcon";
import { useEffect, useRef } from "react";

interface CardProps {
    title: string;
    link: string;
    type: "twitter" | "youtube";
}

export function Card({title, link, type}: CardProps) {
    const twitterRef = useRef<HTMLDivElement>(null);
    const isHtml = link.trim().startsWith("<");

    useEffect(() => {
        if (type !== "twitter") return;
        const el = twitterRef.current;
        if (!el) return;

        const html = isHtml
            ? link
            : `<blockquote class="twitter-tweet"><a href="${link.replace("x.com", "twitter.com")}"></a></blockquote>`;

        const renderTweet = () => {
            // @ts-ignore - injected by widgets.js
            if (window.twttr && window.twttr.widgets) {
                el.innerHTML = html;
                // @ts-ignore
                window.twttr.widgets.load(el);
            }
        };

        // @ts-ignore
        if (window.twttr && window.twttr.widgets) {
            renderTweet();
            return;
        }

        if (!document.getElementById("twitter-widgetjs")) {
            const script = document.createElement("script");
            script.src = "https://platform.twitter.com/widgets.js";
            script.id = "twitter-widgetjs";
            script.async = true;
            script.onload = renderTweet;
            document.head.appendChild(script);
        } else {
            const poll = setInterval(() => {
                // @ts-ignore
                if (window.twttr && window.twttr.widgets) {
                    clearInterval(poll);
                    renderTweet();
                }
            }, 100);
            setTimeout(() => clearInterval(poll), 5000);
        }
    }, [type, isHtml, link]);

    return (
        <div>
            <div className="p-4 bg-white rounded-md border-gray-200 max-w-72 border min-h-48 min-w-72">
                <div className="flex justify-between">
                    <div className="flex items-center text-md">
                        <div className="text-gray-500 pr-2">
                            <ShareIcon />
                        </div>
                        {title}
                    </div>
                    <div className="flex items-center">
                        <div className="pr-2 text-gray-500">
                            <a href={link} target="_blank">
                                <ShareIcon />
                            </a>
                        </div>
                        <div className="text-gray-500">
                            <ShareIcon />
                        </div>
                    </div>
                </div>

                <div className="pt-4">
                    {isHtml && type === "youtube" ? (
                        <div className="relative w-full aspect-video overflow-hidden rounded">
                            <div
                                className="absolute inset-0 [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:!w-full [&_iframe]:!h-full"
                                dangerouslySetInnerHTML={{ __html: link }}
                            />
                        </div>
                    ) : type === "youtube" ? (
                        <div className="relative w-full aspect-video overflow-hidden rounded">
                            <iframe
                                className="absolute inset-0 w-full h-full"
                                src={link.replace("watch", "embed").replace("?v=", "/")}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                            />
                        </div>
                    ) : (
                        <div
                            ref={twitterRef}
                            className="w-full max-h-80 overflow-y-auto overflow-hidden rounded [&_iframe]:!w-full"
                        />
                    )}
                </div>
            </div>
        </div>
    );
}
