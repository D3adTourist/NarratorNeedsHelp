import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const submissionKindEnum = pgEnum("submission_kind", [
  "thought",
  "story",
  "unfinished",
  "letter",
  "memory",
  "confession",
  "observation",
  "fiction",
]);

export const identityModeEnum = pgEnum("identity_mode", [
  "anonymous",
  "pseudonym",
  "name",
]);

export const provenanceEnum = pgEnum("provenance", [
  "community",
  "origin",
  "demonstration",
]);

export const submissionStatusEnum = pgEnum("submission_status", [
  "pending_review",
  "published",
  "hidden",
  "removed",
]);

export const reportStatusEnum = pgEnum("report_status", [
  "open",
  "resolved",
  "dismissed",
]);

export const userRoleEnum = pgEnum("user_role", ["reader", "moderator", "admin"]);

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  isAnonymous: boolean("is_anonymous").default(false),
  role: userRoleEnum("role").notNull().default("reader"),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const submissions = pgTable(
  "submissions",
  {
    id: text("id").primaryKey(),
    accession: text("accession").notNull(),
    title: text("title"),
    body: text("body").notNull(),
    kind: submissionKindEnum("kind").notNull(),
    identityMode: identityModeEnum("identity_mode").notNull(),
    displayName: text("display_name"),
    contextNote: text("context_note"),
    provenance: provenanceEnum("provenance").notNull().default("community"),
    status: submissionStatusEnum("status").notNull().default("pending_review"),
    contentWarning: text("content_warning"),
    screeningFlags: text("screening_flags"),
    ownerId: text("owner_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("submissions_accession_idx").on(table.accession),
    index("submissions_status_kind_idx").on(table.status, table.kind),
    index("submissions_owner_idx").on(table.ownerId),
    index("submissions_published_idx").on(table.publishedAt),
  ],
);

export const drafts = pgTable(
  "drafts",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title"),
    body: text("body").notNull().default(""),
    kind: submissionKindEnum("kind").notNull().default("thought"),
    identityMode: identityModeEnum("identity_mode").notNull().default("anonymous"),
    displayName: text("display_name"),
    contextNote: text("context_note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("drafts_owner_idx").on(table.ownerId)],
);

export const reports = pgTable(
  "reports",
  {
    id: text("id").primaryKey(),
    submissionId: text("submission_id")
      .notNull()
      .references(() => submissions.id, { onDelete: "cascade" }),
    reporterId: text("reporter_id").references(() => user.id, { onDelete: "set null" }),
    reason: text("reason").notNull(),
    details: text("details"),
    status: reportStatusEnum("status").notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    resolverId: text("resolver_id").references(() => user.id, { onDelete: "set null" }),
  },
  (table) => [
    index("reports_status_idx").on(table.status),
    index("reports_submission_idx").on(table.submissionId),
  ],
);

export const moderationActions = pgTable("moderation_actions", {
  id: text("id").primaryKey(),
  submissionId: text("submission_id")
    .notNull()
    .references(() => submissions.id, { onDelete: "cascade" }),
  actorId: text("actor_id").references(() => user.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const archiveMeta = pgTable("archive_meta", {
  key: text("key").primaryKey(),
  value: integer("value").notNull(),
});

export const authSchema = {
  user,
  session,
  account,
  verification,
};
