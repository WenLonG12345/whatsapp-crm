import { hc } from "hono/client";
import type { AppType } from "../../../server/src/index";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const client = hc<AppType>(API_URL, {
	fetch: (input: RequestInfo | URL, init?: RequestInit) => {
		return fetch(input, {
			...init,
			credentials: "include",
		});
	},
});

// Onboarding API
export const onboardingApi = {
	verifyToken: async (phoneNumberId: string, accessToken: string) => {
		const res = await fetch(`${API_URL}/api/onboarding/verify-token`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "include",
			body: JSON.stringify({ phoneNumberId, accessToken }),
		});
		return res.json();
	},

	saveCredentials: async (data: {
		phoneNumberId: string;
		accessToken: string;
		phoneNumber?: string;
		businessAccountId?: string;
	}) => {
		const res = await fetch(`${API_URL}/api/onboarding/save-credentials`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "include",
			body: JSON.stringify(data),
		});
		return res.json();
	},

	checkWebhookStatus: async () => {
		const res = await fetch(`${API_URL}/api/onboarding/webhook-status`, {
			credentials: "include",
		});
		return res.json();
	},
};

// WhatsApp API
export const whatsappApi = {
	sendMessage: async (to: string, message: string, conversationId?: string) => {
		const res = await fetch(`${API_URL}/api/whatsapp/send-message`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "include",
			body: JSON.stringify({ to, message, conversationId }),
		});
		return res.json();
	},

	getContacts: async () => {
		const res = await fetch(`${API_URL}/api/whatsapp/contacts`, {
			credentials: "include",
		});
		return res.json();
	},

	getConversations: async () => {
		const res = await fetch(`${API_URL}/api/whatsapp/conversations`, {
			credentials: "include",
		});
		return res.json();
	},

	getMessages: async (conversationId: string, limit = 50, offset = 0) => {
		const res = await fetch(`${API_URL}/api/whatsapp/messages`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "include",
			body: JSON.stringify({ conversationId, limit, offset }),
		});
		return res.json();
	},

	getConversation: async (conversationId: string) => {
		const res = await fetch(`${API_URL}/api/whatsapp/conversation`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "include",
			body: JSON.stringify({ conversationId }),
		});
		return res.json();
	},
};
