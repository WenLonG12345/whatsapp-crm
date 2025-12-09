import { pgTable, text, timestamp, boolean, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Users table (compatible with better-auth)
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Sessions table (compatible with better-auth)
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Accounts table (for better-auth credentials)
export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  expiresAt: timestamp("expires_at"),
  password: text("password"), // hashed password for email/password auth
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// WhatsApp Credentials (one per user)
export const whatsappCredentials = pgTable("whatsapp_credentials", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token").notNull(),
  phoneNumberId: text("phone_number_id").notNull(),
  phoneNumber: text("phone_number"), // formatted: +1234567890
  businessAccountId: text("business_account_id"),
  verifyToken: text("verify_token").notNull(), // webhook verify token
  webhookConfigured: boolean("webhook_configured").notNull().default(false),
  webhookVerifiedAt: timestamp("webhook_verified_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Contacts (WhatsApp contacts/customers)
export const contacts = pgTable("contacts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  whatsappId: text("whatsapp_id").notNull(), // customer's WhatsApp ID
  phoneNumber: text("phone_number").notNull(),
  name: text("name"),
  profilePictureUrl: text("profile_picture_url"),
  lastMessageAt: timestamp("last_message_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Conversations (threads between user and contact)
export const conversations = pgTable("conversations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  contactId: uuid("contact_id")
    .notNull()
    .references(() => contacts.id, { onDelete: "cascade" }),
  lastMessageId: uuid("last_message_id"),
  lastMessageAt: timestamp("last_message_at"),
  unreadCount: text("unread_count").default("0"), // string to avoid number overflow
  archived: boolean("archived").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Messages (WhatsApp messages)
export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  conversationId: uuid("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  whatsappMessageId: text("whatsapp_message_id").notNull().unique(), // from WhatsApp
  direction: text("direction").notNull(), // 'inbound' | 'outbound'
  status: text("status").notNull(), // 'sent' | 'delivered' | 'read' | 'failed'
  type: text("type").notNull(), // 'text' | 'image' | 'video' | 'document' | 'audio'
  content: text("content"), // message body/text
  mediaUrl: text("media_url"), // if media message
  mimeType: text("mime_type"),
  timestamp: timestamp("timestamp").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Webhook Logs (for debugging)
export const webhookLogs = pgTable("webhook_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  method: text("method").notNull(), // GET or POST
  payload: text("payload").notNull(), // JSON stringified
  status: text("status").notNull(), // 'success' | 'error'
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  whatsappCredential: one(whatsappCredentials, {
    fields: [users.id],
    references: [whatsappCredentials.userId],
  }),
  contacts: many(contacts),
  conversations: many(conversations),
  sessions: many(sessions),
  accounts: many(accounts),
}));

export const whatsappCredentialsRelations = relations(
  whatsappCredentials,
  ({ one }) => ({
    user: one(users, {
      fields: [whatsappCredentials.userId],
      references: [users.id],
    }),
  })
);

export const contactsRelations = relations(contacts, ({ one, many }) => ({
  user: one(users, {
    fields: [contacts.userId],
    references: [users.id],
  }),
  conversations: many(conversations),
}));

export const conversationsRelations = relations(
  conversations,
  ({ one, many }) => ({
    user: one(users, {
      fields: [conversations.userId],
      references: [users.id],
    }),
    contact: one(contacts, {
      fields: [conversations.contactId],
      references: [contacts.id],
    }),
    messages: many(messages),
    lastMessage: one(messages, {
      fields: [conversations.lastMessageId],
      references: [messages.id],
    }),
  })
);

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));
