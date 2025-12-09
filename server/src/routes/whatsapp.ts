import { Hono } from "hono";
import { db } from "../db/index.js";
import {
  whatsappCredentials,
  contacts,
  conversations,
  messages,
} from "../db/schema/index.js";
import { authMiddleware, getAuthUser } from "../auth/middleware.js";
import {
  sendMessageSchema,
  listMessagesSchema,
  getConversationSchema,
} from "../lib/schemas.js";
import { validate, sendWhatsAppMessage } from "../lib/utils.js";
import { eq, desc, and } from "drizzle-orm";
import { nanoid } from "nanoid";

const app = new Hono();

// Apply auth middleware to all routes
app.use("*", authMiddleware);

// Send message
app.post("/send-message", async (c) => {
  const user = getAuthUser(c);
  const body = await c.req.json();
  const { to, message, conversationId } = validate(sendMessageSchema, body);

  // Get user's WhatsApp credentials
  const credential = await db.query.whatsappCredentials.findFirst({
    where: eq(whatsappCredentials.userId, user.id),
  });

  if (!credential) {
    return c.json({ error: "WhatsApp not configured" }, 400);
  }

  // Send message via WhatsApp API
  const result = await sendWhatsAppMessage(
    credential.phoneNumberId,
    credential.accessToken,
    to,
    message
  );

  // Find or create contact
  let contact = await db.query.contacts.findFirst({
    where: and(eq(contacts.userId, user.id), eq(contacts.phoneNumber, to)),
  });

  if (!contact) {
    const [newContact] = await db
      .insert(contacts)
      .values({
        userId: user.id,
        whatsappId: to,
        phoneNumber: to,
        lastMessageAt: new Date(),
      })
      .returning();
    contact = newContact;
  }

  // Find or create conversation
  let conversation;
  if (conversationId) {
    conversation = await db.query.conversations.findFirst({
      where: eq(conversations.id, conversationId),
    });
  } else {
    conversation = await db.query.conversations.findFirst({
      where: and(
        eq(conversations.userId, user.id),
        eq(conversations.contactId, contact.id)
      ),
    });
  }

  if (!conversation) {
    const [newConversation] = await db
      .insert(conversations)
      .values({
        userId: user.id,
        contactId: contact.id,
        lastMessageAt: new Date(),
      })
      .returning();
    conversation = newConversation;
  }

  // Save message to database
  const [savedMessage] = await db
    .insert(messages)
    .values({
      conversationId: conversation.id,
      whatsappMessageId: result.messages[0].id,
      direction: "outbound",
      status: "sent",
      type: "text",
      content: message,
      timestamp: new Date(),
    })
    .returning();

  // Update conversation
  await db
    .update(conversations)
    .set({
      lastMessageId: savedMessage.id,
      lastMessageAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(conversations.id, conversation.id));

  return c.json({
    success: true,
    messageId: savedMessage.id,
    whatsappMessageId: result.messages[0].id,
  });
});

// List contacts
app.get("/contacts", async (c) => {
  const user = getAuthUser(c);

  const allContacts = await db.query.contacts.findMany({
    where: eq(contacts.userId, user.id),
    orderBy: [desc(contacts.lastMessageAt)],
  });

  return c.json({ contacts: allContacts });
});

// List conversations
app.get("/conversations", async (c) => {
  const user = getAuthUser(c);

  const allConversations = await db.query.conversations.findMany({
    where: eq(conversations.userId, user.id),
    orderBy: [desc(conversations.lastMessageAt)],
    with: {
      contact: true,
      lastMessage: true,
    },
  });

  return c.json({ conversations: allConversations });
});

// List messages in a conversation
app.post("/messages", async (c) => {
  const user = getAuthUser(c);
  const body = await c.req.json();
  const { conversationId, limit, offset } = validate(listMessagesSchema, body);

  // Verify user owns this conversation
  const conversation = await db.query.conversations.findFirst({
    where: and(
      eq(conversations.id, conversationId),
      eq(conversations.userId, user.id)
    ),
  });

  if (!conversation) {
    return c.json({ error: "Conversation not found" }, 404);
  }

  const allMessages = await db.query.messages.findMany({
    where: eq(messages.conversationId, conversationId),
    orderBy: [desc(messages.timestamp)],
    limit,
    offset,
  });

  return c.json({ messages: allMessages });
});

// Get conversation details
app.post("/conversation", async (c) => {
  const user = getAuthUser(c);
  const body = await c.req.json();
  const { conversationId } = validate(getConversationSchema, body);

  const conversation = await db.query.conversations.findFirst({
    where: and(
      eq(conversations.id, conversationId),
      eq(conversations.userId, user.id)
    ),
    with: {
      contact: true,
      lastMessage: true,
    },
  });

  if (!conversation) {
    return c.json({ error: "Conversation not found" }, 404);
  }

  return c.json({ conversation });
});

export default app;
