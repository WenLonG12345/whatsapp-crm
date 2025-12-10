import { useNavigate } from "@tanstack/react-router";
import { Check, Copy, ExternalLink, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { onboardingApi } from "../../lib/api";

export function WebhookStep() {
	const navigate = useNavigate();
	const [webhookUrl, setWebhookUrl] = useState("");
	const [verifyToken, setVerifyToken] = useState("");
	const [checking, setChecking] = useState(true);
	const [configured, setConfigured] = useState(false);
	const [copied, setCopied] = useState<"url" | "token" | null>(null);

	useEffect(() => {
		// Get webhook credentials
		onboardingApi.checkWebhookStatus().then((data) => {
			if (data.webhookUrl) setWebhookUrl(data.webhookUrl);
			if (data.verifyToken) setVerifyToken(data.verifyToken);
			setConfigured(data.configured || false);
			setChecking(false);
		});

		// Poll for webhook verification every 3 seconds
		const interval = setInterval(async () => {
			const status = await onboardingApi.checkWebhookStatus();
			if (status.configured) {
				setConfigured(true);
				setTimeout(() => {
					navigate({ to: "/onboarding/finish" });
				}, 1500);
			}
		}, 3000);

		return () => clearInterval(interval);
	}, [navigate]);

	const copyToClipboard = (text: string, type: "url" | "token") => {
		navigator.clipboard.writeText(text);
		setCopied(type);
		setTimeout(() => setCopied(null), 2000);
	};

	if (checking) {
		return (
			<div className="flex items-center justify-center py-12">
				<Loader2 className="w-8 h-8 animate-spin text-blue-600" />
			</div>
		);
	}

	return (
		<div className="max-w-2xl mx-auto space-y-6">
			<div className="text-center space-y-2">
				<h2 className="text-2xl font-bold text-gray-900">Configure Webhook</h2>
				<p className="text-gray-600">
					Set up the webhook in your Meta Developer Console to receive messages.
				</p>
			</div>

			{configured ? (
				<div className="flex items-center justify-center gap-3 p-6 bg-green-50 border-2 border-green-200 rounded-lg">
					<Check className="w-6 h-6 text-green-600" />
					<p className="text-lg font-semibold text-green-800">
						Webhook configured successfully!
					</p>
				</div>
			) : (
				<>
					<div className="space-y-4">
						<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
							<p className="text-sm text-yellow-800">
								<strong>Important:</strong> Complete these steps in your Meta
								Developer Console to enable message receiving.
							</p>
						</div>

						<div className="space-y-4 bg-white border border-gray-200 rounded-lg p-6">
							<h3 className="font-semibold text-gray-900">
								Setup Instructions:
							</h3>

							<ol className="space-y-4 text-sm">
								<li className="flex gap-3">
									<span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
										1
									</span>
									<div className="flex-1">
										<p className="text-gray-700">
											Go to your{" "}
											<a
												href="https://developers.facebook.com/apps"
												target="_blank"
												rel="noopener noreferrer"
												className="text-blue-600 underline inline-flex items-center gap-1"
											>
												Meta Developer Console
												<ExternalLink className="w-3 h-3" />
											</a>
										</p>
									</div>
								</li>

								<li className="flex gap-3">
									<span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
										2
									</span>
									<div className="flex-1 space-y-2">
										<p className="text-gray-700">
											Navigate to WhatsApp {"->"} Configuration {"->"} Webhook
										</p>
									</div>
								</li>

								<li className="flex gap-3">
									<span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
										3
									</span>
									<div className="flex-1 space-y-2">
										<p className="text-gray-700">Enter the Callback URL:</p>
										<div className="flex items-center gap-2 p-3 bg-gray-50 border border-gray-200 rounded font-mono text-xs">
											<span className="flex-1 break-all">{webhookUrl}</span>
											<button
												type="button"
												onClick={() => copyToClipboard(webhookUrl, "url")}
												className="flex-shrink-0 p-2 hover:bg-gray-200 rounded transition-colors"
											>
												{copied === "url" ? (
													<Check className="w-4 h-4 text-green-600" />
												) : (
													<Copy className="w-4 h-4 text-gray-600" />
												)}
											</button>
										</div>
									</div>
								</li>

								<li className="flex gap-3">
									<span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
										4
									</span>
									<div className="flex-1 space-y-2">
										<p className="text-gray-700">Enter the Verify Token:</p>
										<div className="flex items-center gap-2 p-3 bg-gray-50 border border-gray-200 rounded font-mono text-xs">
											<span className="flex-1 break-all">{verifyToken}</span>
											<button
												type="button"
												onClick={() => copyToClipboard(verifyToken, "token")}
												className="flex-shrink-0 p-2 hover:bg-gray-200 rounded transition-colors"
											>
												{copied === "token" ? (
													<Check className="w-4 h-4 text-green-600" />
												) : (
													<Copy className="w-4 h-4 text-gray-600" />
												)}
											</button>
										</div>
									</div>
								</li>

								<li className="flex gap-3">
									<span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
										5
									</span>
									<div className="flex-1">
										<p className="text-gray-700">Click "Verify and Save"</p>
									</div>
								</li>

								<li className="flex gap-3">
									<span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-semibold">
										6
									</span>
									<div className="flex-1">
										<p className="text-gray-700">
											Subscribe to webhook fields: <strong>messages</strong>
										</p>
									</div>
								</li>
							</ol>
						</div>
					</div>

					<div className="flex items-center justify-center gap-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
						<Loader2 className="w-5 h-5 animate-spin text-blue-600" />
						<p className="text-sm text-blue-800">
							Waiting for webhook verification...
						</p>
					</div>
				</>
			)}
		</div>
	);
}
