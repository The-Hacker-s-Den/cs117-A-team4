CREATE TABLE "feedback" (
	"uuid" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_cmsid" text NOT NULL,
	"group_uuid" uuid NOT NULL,
	"title" text NOT NULL,
	"message" text NOT NULL,
	"rating" integer,
	"status" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "group_members" (
	"groups_uuid" uuid NOT NULL,
	"users_uuid" text NOT NULL,
	CONSTRAINT "group_members_groups_uuid_users_uuid_pk" PRIMARY KEY("groups_uuid","users_uuid")
);
--> statement-breakpoint
CREATE TABLE "groups" (
	"uuid" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"leader" text,
	"topic" text,
	"start_time" timestamp with time zone,
	"location" text,
	"duration" integer,
	"status" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"cms_id" text PRIMARY KEY NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"date_of_birth" date,
	"gender" text,
	"phone_number" text,
	"department" text,
	"degree" text,
	"semester" integer,
	"gpa" numeric(4, 2),
	"interested_courses" text[] DEFAULT '{}' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_user_cmsid_users_cms_id_fk" FOREIGN KEY ("user_cmsid") REFERENCES "public"."users"("cms_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_group_uuid_groups_uuid_fk" FOREIGN KEY ("group_uuid") REFERENCES "public"."groups"("uuid") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "group_members" ADD CONSTRAINT "group_members_groups_uuid_groups_uuid_fk" FOREIGN KEY ("groups_uuid") REFERENCES "public"."groups"("uuid") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "group_members" ADD CONSTRAINT "group_members_users_uuid_users_cms_id_fk" FOREIGN KEY ("users_uuid") REFERENCES "public"."users"("cms_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "groups" ADD CONSTRAINT "groups_leader_users_cms_id_fk" FOREIGN KEY ("leader") REFERENCES "public"."users"("cms_id") ON DELETE set null ON UPDATE no action;