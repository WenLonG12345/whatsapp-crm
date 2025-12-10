import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import dayjs from "dayjs";
import { ArrowLeft, Loader2, MoreVertical, Phone, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { whatsappApi } from "../../lib/api";

export const Route = createFileRoute("/chat/$conversationId")({
	component: ChatPage,
});

function ChatPage() {
	const { conversationId } = Route.useParams();
	const queryClient = useQueryClient();
	const messagesEndRef = useRef<HTMLDivElement>(null);
	const [message, setMessage] = useState("");

	// Fetch conversation details
	const { data: conversation } = useQuery({
		queryKey: ["conversation", conversationId],
		queryFn: () => whatsappApi.getConversation(conversationId),
	});

	// Fetch messages
	const { data: messagesData, isLoading } = useQuery({
		queryKey: ["messages", conversationId],
		queryFn: () => whatsappApi.getMessages(conversationId),
		refetchInterval: 3000, // Poll every 3 seconds for new messages
	});

	// Send message mutation
	const sendMessageMutation = useMutation({
		mutationFn: (text: string) =>
			whatsappApi.sendMessage(
				conversation?.conversation.contact.phoneNumber,
				text,
				conversationId,
			),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
			queryClient.invalidateQueries({ queryKey: ["conversations"] });
			setMessage("");
		},
	});

	const handleSend = () => {
		if (!message.trim()) return;
		sendMessageMutation.mutate(message);
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	// Scroll to bottom when messages update
	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messagesData?.messages]);

	const contact = conversation?.conversation.contact;
	const messages = messagesData?.messages || [];

	return (
		<div className="h-screen flex bg-gray-50">
			{/* Mobile back button (hidden on desktop) */}
			<div className="md:hidden">
				<Link to="/inbox" className="p-2 hover:bg-gray-100 rounded-lg">
					<ArrowLeft className="w-6 h-6" />
				</Link>
			</div>

			{/* Chat Area */}
			<div className="flex-1 flex flex-col bg-white">
				{/* Chat Header */}
				<div className="p-4 border-b border-gray-200 flex items-center justify-between bg-white">
					<div className="flex items-center gap-3">
						<Link
							to="/inbox"
							className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
						>
							<ArrowLeft className="w-5 h-5" />
						</Link>
						{contact && (
							<>
								<div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-white font-semibold">
									{contact.name?.[0] || contact.phoneNumber[0]}
								</div>
								<div>
									<h2 className="font-semibold text-gray-900">
										{contact.name || "Unknown"}
									</h2>
									<p className="text-xs text-gray-500">{contact.phoneNumber}</p>
								</div>
							</>
						)}
					</div>
					<div className="flex items-center gap-2">
						<button
							className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
							type="button"
						>
							<Phone className="w-5 h-5 text-gray-600" />
						</button>
						<button
							className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
							type="button"
						>
							<MoreVertical className="w-5 h-5 text-gray-600" />
						</button>
					</div>
				</div>

				{/* Messages Area */}
				<div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
					{isLoading ? (
						<div className="flex items-center justify-center h-full">
							<Loader2 className="w-8 h-8 animate-spin text-blue-600" />
						</div>
					) : messages.length === 0 ? (
						<div className="flex items-center justify-center h-full text-gray-500">
							<div className="text-center">
								<p>No messages yet</p>
								<p className="text-sm mt-1">Start the conversation!</p>
							</div>
						</div>
					) : (
						<>
							{messages.reverse().map((msg) => (
								<div
									key={msg.id}
									className={`flex ${
										msg.direction === "outbound"
											? "justify-end"
											: "justify-start"
									}`}
								>
									<div
										className={`max-w-[70%] rounded-lg px-4 py-2 ${
											msg.direction === "outbound"
												? "bg-blue-600 text-white"
												: "bg-white border border-gray-200 text-gray-900"
										}`}
									>
										<p className="text-sm whitespace-pre-wrap break-words">
											{msg.content}
										</p>
										<div
											className={`flex items-center justify-end gap-1 mt-1 text-xs ${
												msg.direction === "outbound"
													? "text-blue-100"
													: "text-gray-500"
											}`}
										>
											<span>{dayjs(msg.timestamp).format("HH:mm")}</span>
											{msg.direction === "outbound" && (
												<span>
													{msg.status === "read" && "✓✓"}
													{msg.status === "delivered" && "✓✓"}
													{msg.status === "sent" && "✓"}
												</span>
											)}
										</div>
									</div>
								</div>
							))}
							<div ref={messagesEndRef} />
						</>
					)}
				</div>

				{/* Message Input */}
				<div className="p-4 border-t border-gray-200 bg-white">
					<div className="flex items-end gap-2">
						<textarea
							value={message}
							onChange={(e) => setMessage(e.target.value)}
							onKeyPress={handleKeyPress}
							placeholder="Type a message..."
							rows={1}
							className="flex-1 px-4 py-2 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
							style={{ minHeight: "42px", maxHeight: "120px" }}
						/>
						<button
							type="button"
							onClick={handleSend}
							disabled={!message.trim() || sendMessageMutation.isPending}
							className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
						>
							{sendMessageMutation.isPending ? (
								<Loader2 className="w-5 h-5 animate-spin" />
							) : (
								<Send className="w-5 h-5" />
							)}
						</button>
					</div>
				</div>
			</div>

			{/* Contact Info Sidebar (optional, for desktop) */}
			<div className="hidden xl:block w-80 bg-white border-l border-gray-200 p-6">
				{contact && (
					<div className="space-y-6">
						<div className="text-center">
							<div className="w-24 h-24 bg-gray-300 rounded-full flex items-center justify-center text-white text-3xl font-semibold mx-auto mb-4">
								{contact.name?.[0] || contact.phoneNumber[0]}
							</div>
							<h3 className="font-semibold text-gray-900 text-lg">
								{contact.name || "Unknown"}
							</h3>
							<p className="text-sm text-gray-500 mt-1">
								{contact.phoneNumber}
							</p>
						</div>

						<div className="space-y-3 pt-6 border-t border-gray-200">
							<h4 className="text-xs font-semibold text-gray-500 uppercase">
								Contact Info
							</h4>
							<div className="space-y-2 text-sm">
								<div>
									<span className="text-gray-500">Phone:</span>
									<p className="font-medium text-gray-900">
										{contact.phoneNumber}
									</p>
								</div>
								{contact.name && (
									<div>
										<span className="text-gray-500">Name:</span>
										<p className="font-medium text-gray-900">{contact.name}</p>
									</div>
								)}
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
