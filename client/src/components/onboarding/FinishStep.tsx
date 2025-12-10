import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

export function FinishStep() {
	return (
		<div className="max-w-2xl mx-auto text-center space-y-8 py-12">
			<div className="flex justify-center">
				<div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center">
					<Check className="w-10 h-10 text-white" />
				</div>
			</div>

			<div className="space-y-4">
				<h2 className="text-3xl font-bold text-gray-900">You're All Set!</h2>
				<p className="text-lg text-gray-600 max-w-xl mx-auto">
					Your WhatsApp Business account is now connected and ready to use. You
					can start managing conversations right away.
				</p>
			</div>

			<div className="grid md:grid-cols-3 gap-4 py-6">
				<div className="p-4 bg-green-50 border border-green-200 rounded-lg">
					<div className="flex items-center justify-center w-8 h-8 bg-green-600 text-white rounded-full mx-auto mb-2">
						<Check className="w-5 h-5" />
					</div>
					<p className="text-sm font-medium text-gray-900">
						WhatsApp Connected
					</p>
				</div>
				<div className="p-4 bg-green-50 border border-green-200 rounded-lg">
					<div className="flex items-center justify-center w-8 h-8 bg-green-600 text-white rounded-full mx-auto mb-2">
						<Check className="w-5 h-5" />
					</div>
					<p className="text-sm font-medium text-gray-900">
						Webhook Configured
					</p>
				</div>
				<div className="p-4 bg-green-50 border border-green-200 rounded-lg">
					<div className="flex items-center justify-center w-8 h-8 bg-green-600 text-white rounded-full mx-auto mb-2">
						<Check className="w-5 h-5" />
					</div>
					<p className="text-sm font-medium text-gray-900">Ready to Use</p>
				</div>
			</div>

			<div className="space-y-4">
				<Link
					to="/inbox"
					className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
				>
					Go to Inbox
					<ArrowRight className="w-5 h-5" />
				</Link>
			</div>

			<div className="pt-8 border-t border-gray-200">
				<p className="text-sm text-gray-500">
					Need help? Check out our{" "}
					<a href="/" className="text-blue-600 underline">
						documentation
					</a>{" "}
					or{" "}
					<a href="/" className="text-blue-600 underline">
						contact support
					</a>
					.
				</p>
			</div>
		</div>
	);
}
