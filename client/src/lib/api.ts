import { hc } from "hono/client";
import { toast } from "sonner";
import type { AppType } from "../../../server/src";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const client = hc<AppType>(API_URL, {
	fetch: (input: RequestInfo | URL, init?: RequestInit) => {
		return fetch(input, {
			...init,
			credentials: "include",
		});
	},
});

export const onboardingApi = {
	verifyToken: async (phoneNumberId: string, accessToken: string) => {
		const res = await client.api.onboarding["verify-token"].$post({
			json: { phoneNumberId, accessToken },
		});

		if (!res.ok) {
			const error = await res.json();
			const errorMessage =
				"error" in error
					? error.error
					: `Request failed with status ${res.status}`;
			toast.error(errorMessage);
			throw new Error(errorMessage);
		}

		return res.json();
	},

	saveCredentials: async (data: {
		phoneNumberId: string;
		accessToken: string;
		phoneNumber?: string;
		businessAccountId?: string;
	}) => {
		const res = await client.api.onboarding["save-credentials"].$post({
			json: data,
		});

		if (!res.ok) {
			const error = await res.json();
			const errorMessage =
				"error" in error
					? error.error
					: `Request failed with status ${res.status}`;
			toast.error(errorMessage);
			throw new Error(errorMessage);
		}

		return res.json();
	},

	checkWebhookStatus: async () => {
		const res = await client.api.onboarding["webhook-status"].$get();

		if (!res.ok) {
			const error = await res.json();
			const errorMessage =
				"error" in error
					? error.error
					: `Request failed with status ${res.status}`;
			toast.error(errorMessage);
			throw new Error(errorMessage);
		}

		return res.json();
	},
};

// WhatsApp API using Hono RPC
export const whatsappApi = {
	sendMessage: async (to: string, message: string, conversationId?: string) => {
		const res = await client.api.whatsapp["send-message"].$post({
			json: { to, message, conversationId },
		});

		if (!res.ok) {
			const error = await res.json();
			const errorMessage =
				"error" in error
					? error.error
					: `Request failed with status ${res.status}`;
			toast.error(errorMessage);
			throw new Error(errorMessage);
		}

		return res.json();
	},

	getContacts: async () => {
		const res = await client.api.whatsapp.contacts.$get();

		if (!res.ok) {
			const error = await res.json();
			const errorMessage =
				"error" in error
					? error.error
					: `Request failed with status ${res.status}`;
			toast.error(errorMessage);
			throw new Error(errorMessage);
		}

		return res.json();
	},

	getConversations: async () => {
		const res = await client.api.whatsapp.conversations.$get();

		if (!res.ok) {
			const error = await res.json();
			const errorMessage =
				"error" in error
					? error.error
					: `Request failed with status ${res.status}`;
			toast.error(errorMessage);
			throw new Error(errorMessage);
		}

		return res.json();
	},

	getMessages: async (conversationId: string, limit = 50, offset = 0) => {
		const res = await client.api.whatsapp.messages.$post({
			json: { conversationId, limit, offset },
		});

		if (!res.ok) {
			const error = await res.json();
			const errorMessage =
				"error" in error
					? error.error
					: `Request failed with status ${res.status}`;
			toast.error(errorMessage);
			throw new Error(errorMessage);
		}

		return res.json();
	},

	getConversation: async (conversationId: string) => {
		const res = await client.api.whatsapp.conversation.$post({
			json: { conversationId },
		});

		if (!res.ok) {
			const error = await res.json();
			const errorMessage =
				"error" in error
					? error.error
					: `Request failed with status ${res.status}`;
			toast.error(errorMessage);
			throw new Error(errorMessage);
		}

		return res.json();
	},
};
