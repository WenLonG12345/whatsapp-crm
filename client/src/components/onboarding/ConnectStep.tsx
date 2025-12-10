import { useNavigate } from "@tanstack/react-router";
import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";
import { onboardingApi } from "../../lib/api";

export function ConnectStep() {
	const navigate = useNavigate();
	const [phoneNumberId, setPhoneNumberId] = useState("");
	const [accessToken, setAccessToken] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState(false);

	const handleVerify = async () => {
		if (!phoneNumberId || !accessToken) {
			setError("Please fill in all fields");
			return;
		}

		setLoading(true);
		setError("");

		try {
			const result = await onboardingApi.verifyToken(
				phoneNumberId,
				accessToken,
			);

			if (result.success) {
				setSuccess(true);

				// Save credentials
				await onboardingApi.saveCredentials({
					phoneNumberId,
					accessToken,
				});

				// Navigate to webhook step after a short delay
				setTimeout(() => {
					navigate({ to: "/onboarding/webhook" });
				}, 1000);
			} else {
				setError((result.error as any) || "Failed to verify credentials");
			}
		} catch (err) {
			setError(
				"Failed to connect. Please check your credentials and try again.",
			);
			console.error(err);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="max-w-2xl mx-auto space-y-6">
			<div className="text-center space-y-2">
				<h2 className="text-2xl font-bold text-gray-900">
					Connect Your WhatsApp Business Account
				</h2>
				<p className="text-gray-600">
					Enter your WhatsApp Cloud API credentials to connect your business
					account.
				</p>
			</div>

			<div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
				<p className="text-sm text-blue-800">
					<strong>Need help?</strong> You can find these credentials in your{" "}
					<a
						href="https://developers.facebook.com/apps"
						target="_blank"
						rel="noopener noreferrer"
						className="underline font-semibold"
					>
						Meta Developer Console
					</a>
					.
				</p>
			</div>

			<div className="space-y-4">
				<div>
					<label className="block text-sm font-medium text-gray-700 mb-2">
						Phone Number ID *
					</label>
					<input
						type="text"
						value={phoneNumberId}
						onChange={(e) => setPhoneNumberId(e.target.value)}
						placeholder="123456789012345"
						className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
					/>
					<p className="mt-1 text-xs text-gray-500">
						Found in WhatsApp {"->"} API Setup {"->"} Phone Number
					</p>
				</div>

				<div>
					<label className="block text-sm font-medium text-gray-700 mb-2">
						Access Token *
					</label>
					<textarea
						value={accessToken}
						onChange={(e) => setAccessToken(e.target.value)}
						placeholder="EAAxxxxxxxxxxxxxxxxxx..."
						rows={4}
						className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
					/>
					<p className="mt-1 text-xs text-gray-500">
						Temporary access token from Meta Developer Console
					</p>
				</div>
			</div>

			{error && (
				<div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
					<X className="w-5 h-5 flex-shrink-0" />
					<p className="text-sm">{error}</p>
				</div>
			)}

			{success && (
				<div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800">
					<Check className="w-5 h-5 flex-shrink-0" />
					<p className="text-sm">Connection verified successfully!</p>
				</div>
			)}

			<button
				type="button"
				onClick={handleVerify}
				disabled={loading || success}
				className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
			>
				{loading && <Loader2 className="w-5 h-5 animate-spin" />}
				{success ? "Verified!" : loading ? "Verifying..." : "Verify Connection"}
			</button>
		</div>
	);
}
