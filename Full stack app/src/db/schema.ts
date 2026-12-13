import {
  date,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  cmsId: text("cms_id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  dateOfBirth: date("date_of_birth"),
  gender: text("gender"),
  phoneNumber: text("phone_number"),
  department: text("department"),
  degree: text("degree"),
  semester: integer("semester"),
  gpa: numeric("gpa", { precision: 4, scale: 2 }),
  interestedCourses: text("interested_courses").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  // Authentication columns added because the ERD has no login identifier or password.
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});

export const groups = pgTable("groups", {
  uuid: uuid("uuid").primaryKey().defaultRandom(),
  leader: text("leader").references(() => users.cmsId, { onDelete: "set null" }),
  topic: text("topic"),
  startTime: timestamp("start_time", { withTimezone: true }),
  location: text("location"),
  duration: integer("duration"),
  status: text("status"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const groupMembers = pgTable(
  "group_members",
  {
    groupsUuid: uuid("groups_uuid").notNull().references(() => groups.uuid, { onDelete: "cascade" }),
    usersUuid: text("users_uuid").notNull().references(() => users.cmsId, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.groupsUuid, table.usersUuid] })],
);

export const feedback = pgTable("feedback", {
  uuid: uuid("uuid").primaryKey().defaultRandom(),
  userCmsId: text("user_cmsid").notNull().references(() => users.cmsId, { onDelete: "cascade" }),
  groupUuid: uuid("group_uuid").notNull().references(() => groups.uuid, { onDelete: "cascade" }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  rating: integer("rating"),
  status: text("status"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
