import { z } from "zod";

// Auth schemas
export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

// Onboarding schemas
export const verifyWhatsAppTokenSchema = z.object({
  phoneNumberId: z.string().min(1),
  accessToken: z.string().min(1),
});

export const saveWhatsAppCredentialsSchema = z.object({
  phoneNumberId: z.string().min(1),
  accessToken: z.string().min(1),
  phoneNumber: z.string().optional(),
  businessAccountId: z.string().optional(),
});

// WhatsApp message schemas
export const sendMessageSchema = z.object({
  to: z.string().min(1),
  message: z.string().min(1),
  conversationId: z.string().uuid().optional(),
});

export const listMessagesSchema = z.object({
  conversationId: z.string().uuid(),
  limit: z.number().min(1).max(100).default(50),
  offset: z.number().min(0).default(0),
});

export const getConversationSchema = z.object({
  conversationId: z.string().uuid(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyWhatsAppTokenInput = z.infer<
  typeof verifyWhatsAppTokenSchema
>;
export type SaveWhatsAppCredentialsInput = z.infer<
  typeof saveWhatsAppCredentialsSchema
>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type ListMessagesInput = z.infer<typeof listMessagesSchema>;
export type GetConversationInput = z.infer<typeof getConversationSchema>;
