import type { ReactNode } from "react";
import { Logo } from "../icons/Logo";

export function AuthShell({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-gray-50 lg:grid lg:grid-cols-2">
            <aside className="relative hidden overflow-hidden bg-gradient-to-br from-purple-700 via-purple-600 to-indigo-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
                <div className="flex items-center gap-2 text-2xl font-semibold">
                    <Logo />
                    Brainly
                </div>

                <div className="max-w-md">
                    <h2 className="text-4xl font-bold leading-tight">
                        Your second brain, finally in one place.
                    </h2>
                    <p className="mt-4 text-purple-100">
                        Save videos, tweets, documents and links. Pin what matters, find it in seconds, and share your whole brain with one link.
                    </p>

                    <ul className="mt-8 space-y-3 text-sm text-purple-50">
                        <li className="flex items-center gap-3">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15">1</span>
                            Capture anything with a link
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15">2</span>
                            Pin and search your best ideas
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15">3</span>
                            Share a public link in one click
                        </li>
                    </ul>
                </div>

                <p className="text-xs text-purple-200">
                    Built with React, Express and MongoDB.
                </p>
            </aside>

            <main className="flex min-h-screen items-center justify-center px-4 py-12">
                <div className="w-full max-w-md">{children}</div>
            </main>
        </div>
    );
}
