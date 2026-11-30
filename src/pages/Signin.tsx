import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { AuthShell } from "../components/AuthShell";
import { useToast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";
import { Logo } from "../icons/Logo";
import { api, getErrorMessage } from "../lib/api";

export function Signin() {
    const navigate = useNavigate();
    const toast = useToast();
    const { isAuthenticated, login } = useAuth();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    const signin = async (credentials?: { username: string; password: string }) => {
        const finalUsername = (credentials?.username ?? username).trim();
        const finalPassword = credentials?.password ?? password;

        if (!finalUsername || !finalPassword) {
            setError("Please enter your username and password");
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const response = await api.post<{ token: string; username: string }>("/api/v1/signin", {
                username: finalUsername,
                password: finalPassword,
            });
            login(response.data.token, response.data.username);
            toast(`Welcome back, ${response.data.username}`, "success");
            navigate("/dashboard", { replace: true });
        } catch (err) {
            if (axios.isAxiosError(err) && !err.response) {
                setError("Can’t reach the server. Is the backend running?");
            } else {
                setError(getErrorMessage(err, "Incorrect username or password"));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthShell>
            <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
                <div className="flex items-center gap-2 text-xl font-semibold text-gray-900 lg:hidden">
                    <span className="text-purple-600">
                        <Logo />
                    </span>
                    Brainly
                </div>

                <h1 className="mt-4 text-2xl font-bold text-gray-900 lg:mt-0">Welcome back</h1>
                <p className="mt-1 text-sm text-gray-500">Sign in to open your second brain.</p>

                <form
                    className="mt-6 space-y-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        signin();
                    }}
                >
                    <div>
                        <label htmlFor="username" className="mb-1 block text-sm font-medium text-gray-700">
                            Username
                        </label>
                        <input
                            id="username"
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                            autoComplete="username"
                            placeholder="you"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                autoComplete="current-password"
                                placeholder="••••••••"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-10 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((value) => !value)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-600"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-purple-700 disabled:opacity-60"
                    >
                        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                        {loading ? "Signing in…" : "Sign in"}
                    </button>
                </form>

                <div className="mt-6 rounded-xl border border-purple-100 bg-purple-50 p-4">
                    <p className="text-sm font-medium text-purple-900">Just exploring?</p>
                    <p className="mt-0.5 text-xs text-purple-700">
                        Use the demo account with pre-filled notes.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setUsername("demo");
                            setPassword("demo1234");
                            signin({ username: "demo", password: "demo1234" });
                        }}
                        disabled={loading}
                        className="mt-3 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-purple-700 shadow-sm transition hover:bg-purple-100 disabled:opacity-60"
                    >
                        Try the demo →
                    </button>
                </div>

                <p className="mt-6 text-center text-sm text-gray-500">
                    New here?{" "}
                    <Link to="/signup" className="font-semibold text-purple-700 hover:underline">
                        Create an account
                    </Link>
                </p>
            </div>
        </AuthShell>
    );
}
