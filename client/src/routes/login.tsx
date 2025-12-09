import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { authClient } from "../lib/auth";
import { Link } from "@tanstack/react-router";
import { MessageCircle, Loader2 } from "lucide-react";

export const Route = createFileRoute("/login")({
	component: LoginPage,
});

function LoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setError("");

		try {
			await authClient.signIn.email({
				email,
				password,
			});

			// Redirect to inbox after successful login
			window.location.href = "/inbox";
		} catch (err) {
			setError("Invalid email or password");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
			<div className="max-w-md w-full space-y-8">
				<div className="text-center">
					<div className="flex justify-center mb-4">
						<div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center">
							<MessageCircle className="w-8 h-8 text-white" />
						</div>
					</div>
					<h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
					<p className="mt-2 text-gray-600">
						Sign in to your WhatsApp CRM account
					</p>
				</div>

				<form
					onSubmit={handleLogin}
					className="mt-8 space-y-6 bg-white p-8 rounded-lg shadow"
				>
					<div className="space-y-4">
						<div>
							<label
								htmlFor="email"
								className="block text-sm font-medium text-gray-700 mb-2"
							>
								Email address
							</label>
							<input
								id="email"
								name="email"
								type="email"
								autoComplete="email"
								required
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
							/>
						</div>
						<div>
							<label
								htmlFor="password"
								className="block text-sm font-medium text-gray-700 mb-2"
							>
								Password
							</label>
							<input
								id="password"
								name="password"
								type="password"
								autoComplete="current-password"
								required
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
							/>
						</div>
					</div>

					{error && (
						<div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
							{error}
						</div>
					)}

					<button
						type="submit"
						disabled={loading}
						className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
					>
						{loading && <Loader2 className="w-5 h-5 animate-spin" />}
						{loading ? "Signing in..." : "Sign in"}
					</button>

					<div className="text-center text-sm">
						<span className="text-gray-600">Don't have an account? </span>
						<Link
							to="/register"
							className="text-blue-600 hover:underline font-semibold"
						>
							Sign up
						</Link>
					</div>
				</form>
			</div>
		</div>
	);
}
