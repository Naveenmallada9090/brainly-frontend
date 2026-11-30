import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export function NotFound() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-purple-600">404</p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">This page doesn’t exist</h1>
            <p className="mt-2 max-w-sm text-gray-500">
                The link may be broken, or the page may have moved.
            </p>
            <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
            >
                <Home className="h-4 w-4" />
                Go home
            </Link>
        </div>
    );
}
