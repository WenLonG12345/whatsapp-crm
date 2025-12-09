import { Link } from "@tanstack/react-router";
import { MessageCircle, Check, Users, Zap } from "lucide-react";

export function WelcomeStep() {
	return (
		<div className="max-w-2xl mx-auto text-center space-y-8 py-12">
			<div className="space-y-4">
				<div className="flex justify-center">
					<div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center">
						<MessageCircle className="w-10 h-10 text-white" />
					</div>
				</div>
				<h1 className="text-4xl font-bold text-gray-900">
					Welcome to WhatsApp CRM
				</h1>
				<p className="text-lg text-gray-600 max-w-xl mx-auto">
					Connect your WhatsApp Business account and manage all your customer
					conversations from one powerful dashboard.
				</p>
			</div>

			<div className="grid md:grid-cols-3 gap-6 py-8">
				<div className="space-y-3">
					<div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto">
						<MessageCircle className="w-6 h-6 text-blue-600" />
					</div>
					<h3 className="font-semibold text-gray-900">Unified Inbox</h3>
					<p className="text-sm text-gray-600">
						Manage all WhatsApp conversations in one place
					</p>
				</div>
				<div className="space-y-3">
					<div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto">
						<Users className="w-6 h-6 text-blue-600" />
					</div>
					<h3 className="font-semibold text-gray-900">Contact Management</h3>
					<p className="text-sm text-gray-600">
						Keep track of all your customers and leads
					</p>
				</div>
				<div className="space-y-3">
					<div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto">
						<Zap className="w-6 h-6 text-blue-600" />
					</div>
					<h3 className="font-semibold text-gray-900">Real-time Updates</h3>
					<p className="text-sm text-gray-600">
						Instant notifications for new messages
					</p>
				</div>
			</div>

			<div className="space-y-4">
				<h2 className="text-xl font-semibold text-gray-900">
					Let's get started by connecting your WhatsApp Business account
				</h2>
				<Link
					to="/onboarding/connect"
					className="inline-flex items-center justify-center px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
				>
					Start Setup
				</Link>
			</div>

			<div className="pt-8 border-t border-gray-200">
				<p className="text-sm text-gray-500">
					This will take about 5 minutes. You'll need your WhatsApp Business API
					credentials.
				</p>
			</div>
		</div>
	);
}
