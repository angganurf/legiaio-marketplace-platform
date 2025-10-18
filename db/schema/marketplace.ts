import { pgTable, text, timestamp, integer, json, boolean, decimal } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const professionalProfile = pgTable("professional_profile", {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    companyName: text("company_name"),
    title: text("title").notNull(),
    description: text("description").notNull(),
    portfolio: json("portfolio").$default(() => []),
    services: json("services").$default(() => []),
    packages: json("packages").$default(() => []),
    location: text("location"),
    experience: integer("experience_years").default(0),
    rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
    reviewCount: integer("review_count").default(0),
    completedProjects: integer("completed_projects").default(0),
    isLegiaPro: boolean("is_legia_pro").default(false).notNull(),
    verifiedAt: timestamp("verified_at"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
});

export const projectCategory = pgTable("project_category", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    icon: text("icon"),
    color: text("color"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
});

export const project = pgTable("project", {
    id: text("id").primaryKey(),
    clientId: text("client_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    categoryId: text("category_id").references(() => projectCategory.id),
    budget: integer("budget"), // in IDR
    location: text("location"),
    images: json("images").$default(() => []),
    requirements: json("requirements").$default(() => []),
    style: text("style"),
    roomType: text("room_type"),
    propertyType: text("property_type"),
    status: text("status", { enum: ["draft", "open", "in_progress", "completed", "cancelled"] }).default("draft").notNull(),
    featured: boolean("featured").default(false),
    aiGenerated: boolean("ai_generated").default(false),
    aiPrompt: text("ai_prompt"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
    deadline: timestamp("deadline"),
});

export const bid = pgTable("bid", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => project.id, { onDelete: "cascade" }).notNull(),
    professionalId: text("professional_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    amount: integer("amount").notNull(), // in IDR
    timeline: integer("timeline"), // in days
    message: text("message").notNull(),
    terms: json("terms").$default(() => []),
    status: text("status", { enum: ["pending", "accepted", "rejected", "withdrawn"] }).default("pending").notNull(),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
});

export const chatRoom = pgTable("chat_room", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => project.id, { onDelete: "cascade" }),
    clientId: text("client_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    professionalId: text("professional_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    lastMessageAt: timestamp("last_message_at"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
});

export const message = pgTable("message", {
    id: text("id").primaryKey(),
    chatRoomId: text("chat_room_id").references(() => chatRoom.id, { onDelete: "cascade" }).notNull(),
    senderId: text("sender_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    content: text("content").notNull(),
    type: text("type", { enum: ["text", "file", "image", "payment_term"] }).default("text").notNull(),
    metadata: json("metadata").$default(() => {}),
    isRead: boolean("is_read").default(false),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
});

export const transaction = pgTable("transaction", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => project.id, { onDelete: "cascade" }).notNull(),
    clientId: text("client_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    professionalId: text("professional_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    amount: integer("amount").notNull(),
    fee: integer("fee").notNull(), // platform fee
    type: text("type", { enum: ["deposit", "milestone_release", "refund", "withdrawal"] }).notNull(),
    status: text("status", { enum: ["pending", "processing", "completed", "failed", "cancelled"] }).default("pending").notNull(),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    stripeTransferId: text("stripe_transfer_id"),
    terms: json("terms").$default(() => []),
    milestones: json("milestones").$default(() => []),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
    completedAt: timestamp("completed_at"),
});

export const review = pgTable("review", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => project.id, { onDelete: "cascade" }).notNull(),
    reviewerId: text("reviewer_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    revieweeId: text("reviewee_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    rating: integer("rating").notNull(), // 1-5
    comment: text("comment"),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
});

export const aiConversation = pgTable("ai_conversation", {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }).notNull(),
    sessionId: text("session_id").notNull(),
    messages: json("messages").$default(() => []),
    context: json("context").$default(() => {}),
    createdAt: timestamp("created_at").$defaultFn(() => new Date()).notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()).notNull(),
});