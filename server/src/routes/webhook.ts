import { Hono } from "hono";
import { db } from "../db/index.js";
import {
  whatsappCredentials,
  contacts,
  conversations,
  messages,
  webhookLogs,
} from "../db/schema/index.js";
import { eq, and } from "drizzle-orm";
import dotenv from "dotenv";

dotenv.config();

const app = new Hono();

// GET /webhook/whatsapp - Webhook verification
app.get("/", (c) => {
  const mode = c.req.query("hub.mode");
  const token = c.req.query("hub.verify_token");
  const challenge = c.req.query("hub.challenge");

  console.log("📞 Webhook verification request:", { mode, token, challenge });

  // Check if mode and token are correct
  if (mode === "subscribe" && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log("✅ Webhook verified successfully");

    // Mark webhook as configured for all users with this verify token
    // Note: In production, you might want to be more specific about which user's webhook was verified
    db.update(whatsappCredentials)
      .set({
        webhookConfigured: true,
        webhookVerifiedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(whatsappCredentials.verifyToken, token))
      .execute()
      .catch((err) => console.error("Error updating webhook status:", err));

    return c.text(challenge || "", 200);
  }

  console.log("❌ Webhook verification failed");
  return c.text("Forbidden", 403);
});

// POST /webhook/whatsapp - Receive messages
app.post("/", async (c) => {
  try {
    const body = await c.req.json();
    const rawPayload = JSON.stringify(body);

    console.log("📨 Webhook received:", rawPayload);

    // Log webhook for debugging
    await db.insert(webhookLogs).values({
      method: "POST",
      payload: rawPayload,
      status: "success",
    });

    // Quick validation
    if (!body.object || body.object !== "whatsapp_business_account") {
      console.log("⚠️ Not a WhatsApp webhook");
      return c.json({ status: "ok" }, 200);
    }

    // Process entries
    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        if (change.field !== "messages") {
          continue;
        }

        const value = change.value;
        const phoneNumberId = value.metadata?.phone_number_id;

        if (!phoneNumberId) {
          continue;
        }

        // Find user with this phone number ID
        const credential = await db.query.whatsappCredentials.findFirst({
          where: eq(whatsappCredentials.phoneNumberId, phoneNumberId),
        });

        if (!credential) {
          console.log(`⚠️ No user found for phone number ID: ${phoneNumberId}`);
          continue;
        }

        // Process messages
        for (const message of value.messages || []) {
          await processIncomingMessage(
            credential.userId,
            message,
            value.contacts?.[0]
          );
        }

        // Process statuses (delivery, read receipts)
        for (const status of value.statuses || []) {
          await processMessageStatus(credential.userId, status);
        }
      }
    }

    // Always return 200 within 1 second
    return c.json({ status: "ok" }, 200);
  } catch (error) {
    console.error("❌ Webhook processing error:", error);

    // Log error but still return 200
    await db.insert(webhookLogs).values({
      method: "POST",
      payload: JSON.stringify({ error: String(error) }),
      status: "error",
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    });

    return c.json({ status: "ok" }, 200);
  }
});

// Process incoming message
async function processIncomingMessage(
  userId: string,
  message: any,
  contactInfo?: any
) {
  try {
    const from = message.from;
    const whatsappMessageId = message.id;
    const timestamp = new Date(parseInt(message.timestamp) * 1000);

    // Extract message content
    let messageType = message.type;
    let content = "";
    let mediaUrl = "";
    let mimeType = "";

    switch (messageType) {
      case "text":
        content = message.text?.body || "";
        break;
      case "image":
        mediaUrl = message.image?.id || "";
        mimeType = message.image?.mime_type || "";
        content = message.image?.caption || "";
        break;
      case "video":
        mediaUrl = message.video?.id || "";
        mimeType = message.video?.mime_type || "";
        content = message.video?.caption || "";
        break;
      case "document":
        mediaUrl = message.document?.id || "";
        mimeType = message.document?.mime_type || "";
        content = message.document?.filename || "";
        break;
      case "audio":
        mediaUrl = message.audio?.id || "";
        mimeType = message.audio?.mime_type || "";
        break;
      default:
        console.log(`⚠️ Unsupported message type: ${messageType}`);
        return;
    }

    // Find or create contact
    let contact = await db.query.contacts.findFirst({
      where: and(eq(contacts.userId, userId), eq(contacts.whatsappId, from)),
    });

    if (!contact) {
      const [newContact] = await db
        .insert(contacts)
        .values({
          userId,
          whatsappId: from,
          phoneNumber: from,
          name: contactInfo?.profile?.name,
          lastMessageAt: timestamp,
        })
        .returning();
      contact = newContact;
    } else {
      // Update contact info
      await db
        .update(contacts)
        .set({
          name: contactInfo?.profile?.name || contact.name,
          lastMessageAt: timestamp,
          updatedAt: new Date(),
        })
        .where(eq(contacts.id, contact.id));
    }

    // Find or create conversation
    let conversation = await db.query.conversations.findFirst({
      where: and(
        eq(conversations.userId, userId),
        eq(conversations.contactId, contact.id)
      ),
    });

    if (!conversation) {
      const [newConversation] = await db
        .insert(conversations)
        .values({
          userId,
          contactId: contact.id,
          lastMessageAt: timestamp,
        })
        .returning();
      conversation = newConversation;
    }

    // Check if message already exists (prevent duplicates)
    const existingMessage = await db.query.messages.findFirst({
      where: eq(messages.whatsappMessageId, whatsappMessageId),
    });

    if (existingMessage) {
      console.log(`⚠️ Message ${whatsappMessageId} already exists`);
      return;
    }

    // Save message
    const [savedMessage] = await db
      .insert(messages)
      .values({
        conversationId: conversation.id,
        whatsappMessageId,
        direction: "inbound",
        status: "delivered",
        type: messageType,
        content,
        mediaUrl,
        mimeType,
        timestamp,
      })
      .returning();

    // Update conversation with last message
    const currentUnreadCount = parseInt(conversation.unreadCount || "0");
    await db
      .update(conversations)
      .set({
        lastMessageId: savedMessage.id,
        lastMessageAt: timestamp,
        unreadCount: String(currentUnreadCount + 1),
        updatedAt: new Date(),
      })
      .where(eq(conversations.id, conversation.id));

    console.log(`✅ Message ${whatsappMessageId} processed successfully`);
  } catch (error) {
    console.error("❌ Error processing incoming message:", error);
    throw error;
  }
}

// Process message status updates
async function processMessageStatus(userId: string, status: any) {
  try {
    const whatsappMessageId = status.id;
    const newStatus = status.status; // 'sent', 'delivered', 'read', 'failed'

    // Update message status
    await db
      .update(messages)
      .set({
        status: newStatus,
        updatedAt: new Date(),
      })
      .where(eq(messages.whatsappMessageId, whatsappMessageId));

    console.log(
      `✅ Message ${whatsappMessageId} status updated to ${newStatus}`
    );
  } catch (error) {
    console.error("❌ Error processing message status:", error);
  }
}

export default app;
