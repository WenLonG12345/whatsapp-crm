import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Loader2, LogOut, MessageCircle, Search, Settings } from "lucide-react";
import { whatsappApi } from "../lib/api";
import { useSession } from "../lib/auth";

dayjs.extend(relativeTime);

export const Route = createFileRoute("/inbox")({
	component: InboxPage,
});

function InboxPage() {
	const { data: session } = useSession();

	const { data, isLoading } = useQuery({
		queryKey: ["conversations"],
		queryFn: () => whatsappApi.getConversations(),
		refetchInterval: 5000, // Poll every 5 seconds for new messages
	});

	if (!session) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center space-y-4">
					<Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" />
					<p>Loading...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="h-screen flex bg-gray-50">
			{/* Sidebar */}
			<div className="w-80 bg-white border-r border-gray-200 flex flex-col">
				{/* Header */}
				<div className="p-4 border-b border-gray-200">
					<div className="flex items-center justify-between mb-4">
						<h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
							<MessageCircle className="w-6 h-6 text-green-600" />
							WhatsApp CRM
						</h1>
						<div className="flex items-center gap-2">
							<Link
								to="/"
								className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
							>
								<Settings className="w-5 h-5 text-gray-600" />
							</Link>
						</div>
					</div>

					{/* Search */}
					<div className="relative">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
						<input
							type="text"
							placeholder="Search conversations..."
							className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
						/>
					</div>
				</div>

				{/* Conversations List */}
				<div className="flex-1 overflow-y-auto">
					{isLoading ? (
						<div className="flex items-center justify-center h-32">
							<Loader2 className="w-6 h-6 animate-spin text-blue-600" />
						</div>
					) : data?.conversations?.length === 0 ? (
						<div className="p-8 text-center text-gray-500">
							<MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
							<p className="text-sm">No conversations yet</p>
							<p className="text-xs mt-1">Messages will appear here</p>
						</div>
					) : (
						<div className="divide-y divide-gray-100">
							{data?.conversations?.map((conversation) => (
								<Link
									key={conversation.id}
									to="/chat/$conversationId"
									params={{ conversationId: conversation.id }}
									className="block p-4 hover:bg-gray-50 transition-colors"
								>
									<div className="flex items-start gap-3">
										<div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
											{conversation.contact.name?.[0] ||
												conversation.contact.phoneNumber[0]}
										</div>
										<div className="flex-1 min-w-0">
											<div className="flex items-start justify-between mb-1">
												<h3 className="font-semibold text-gray-900 truncate">
													{conversation.contact.name ||
														conversation.contact.phoneNumber}
												</h3>
												{conversation.lastMessageAt && (
													<span className="text-xs text-gray-500 flex-shrink-0 ml-2">
														{dayjs(conversation.lastMessageAt).fromNow()}
													</span>
												)}
											</div>
											{conversation.lastMessage && (
												<p className="text-sm text-gray-600 truncate">
													{conversation.lastMessage.direction === "outbound" &&
														"You: "}
													{conversation.lastMessage.content}
												</p>
											)}
											{parseInt(conversation?.unreadCount ?? "", 10) > 0 && (
												<span className="inline-block mt-1 px-2 py-0.5 bg-green-600 text-white text-xs font-semibold rounded-full">
													{conversation.unreadCount}
												</span>
											)}
										</div>
									</div>
								</Link>
							))}
						</div>
					)}
				</div>

				{/* User Info */}
				<div className="p-4 border-t border-gray-200">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
								{session.user.name?.[0] || session.user.email[0]}
							</div>
							<div>
								<p className="text-sm font-medium text-gray-900">
									{session.user.name}
								</p>
								<p className="text-xs text-gray-500">{session.user.email}</p>
							</div>
						</div>
						<button
							type="button"
							onClick={() => {
								// Handle logout
								window.location.href = "/login";
							}}
							className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
						>
							<LogOut className="w-4 h-4 text-gray-600" />
						</button>
					</div>
				</div>
			</div>

			{/* Empty State */}
			<div className="flex-1 flex items-center justify-center bg-gray-50">
				<div className="text-center text-gray-500">
					<MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
					<p className="text-lg font-medium">Select a conversation</p>
					<p className="text-sm mt-1">
						Choose a conversation from the list to start messaging
					</p>
				</div>
			</div>
		</div>
	);
}
