CREATE TABLE "coupons" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"discount_type" text NOT NULL,
	"discount_value" integer NOT NULL,
	"max_discount" integer,
	"is_active" boolean DEFAULT true NOT NULL,
	"usage_limit" integer,
	"used_count" integer DEFAULT 0 NOT NULL,
	"valid_from" timestamp DEFAULT now() NOT NULL,
	"valid_until" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "coupons_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "events" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "registrations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" text NOT NULL,
	"age" integer NOT NULL,
	"gender" text NOT NULL,
	"whatsapp" text NOT NULL,
	"email" text NOT NULL,
	"jito_member_status" text NOT NULL,
	"jito_chapter" text,
	"occupation" text NOT NULL,
	"occupation_other" text,
	"motivations" jsonb NOT NULL,
	"interested_events" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"accommodation" boolean NOT NULL,
	"accommodation_allocated" boolean DEFAULT false,
	"accommodation_details" text,
	"accommodation_allocation_date" timestamp,
	"payment_status" text DEFAULT 'payment_confirmation_pending' NOT NULL,
	"payment_gateway" text,
	"payment_ref" text,
	"payment_order_id" text,
	"payment_amount" integer,
	"coupon_code" text,
	"discount_amount" integer DEFAULT 0,
	"ticket_code" text,
	"qr_token" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"paid_at" timestamp,
	"checked_in_at" timestamp,
	CONSTRAINT "registrations_ticket_code_unique" UNIQUE("ticket_code"),
	CONSTRAINT "registrations_qr_token_unique" UNIQUE("qr_token")
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" varchar PRIMARY KEY DEFAULT 'app_settings' NOT NULL,
	"booking_enabled" boolean DEFAULT true NOT NULL,
	"early_bird_enabled" boolean DEFAULT false NOT NULL,
	"early_bird_price" integer DEFAULT 1500 NOT NULL,
	"regular_price" integer DEFAULT 2000 NOT NULL,
	"coupons_enabled" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
