import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_backdrop_area" AS ENUM('page', 'top');
  CREATE TYPE "public"."enum_backdrop_look" AS ENUM('theme', 'dark');
  CREATE TYPE "public"."enum_sectors_page_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__sectors_page_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "sectors_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"headline" varchar,
  	"text" varchar,
  	"backdrop_photo_id" integer,
  	"backdrop_fade" numeric DEFAULT 85,
  	"backdrop_area" "enum_backdrop_area" DEFAULT 'page',
  	"backdrop_look" "enum_backdrop_look" DEFAULT 'theme',
  	"backdrop_colour" varchar,
  	"text_styles" jsonb,
  	"search_title" varchar,
  	"search_description" varchar,
  	"_status" "enum_sectors_page_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_sectors_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_eyebrow" varchar,
  	"version_headline" varchar,
  	"version_text" varchar,
  	"version_backdrop_photo_id" integer,
  	"version_backdrop_fade" numeric DEFAULT 85,
  	"version_backdrop_area" "enum_backdrop_area" DEFAULT 'page',
  	"version_backdrop_look" "enum_backdrop_look" DEFAULT 'theme',
  	"version_backdrop_colour" varchar,
  	"version_text_styles" jsonb,
  	"version_search_title" varchar,
  	"version_search_description" varchar,
  	"version__status" "enum__sectors_page_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  ALTER TABLE "hero" ADD COLUMN "text_styles" jsonb;
  ALTER TABLE "_hero_v" ADD COLUMN "version_text_styles" jsonb;
  ALTER TABLE "home_facts" ADD COLUMN "text_styles" jsonb;
  ALTER TABLE "_home_facts_v" ADD COLUMN "version_text_styles" jsonb;
  ALTER TABLE "about_page" ADD COLUMN "backdrop_photo_id" integer;
  ALTER TABLE "about_page" ADD COLUMN "backdrop_fade" numeric DEFAULT 85;
  ALTER TABLE "about_page" ADD COLUMN "backdrop_area" "enum_backdrop_area" DEFAULT 'page';
  ALTER TABLE "about_page" ADD COLUMN "backdrop_look" "enum_backdrop_look" DEFAULT 'theme';
  ALTER TABLE "about_page" ADD COLUMN "backdrop_colour" varchar;
  ALTER TABLE "about_page" ADD COLUMN "text_styles" jsonb;
  ALTER TABLE "about_page" ADD COLUMN "search_title" varchar;
  ALTER TABLE "about_page" ADD COLUMN "search_description" varchar;
  ALTER TABLE "_about_page_v" ADD COLUMN "version_backdrop_photo_id" integer;
  ALTER TABLE "_about_page_v" ADD COLUMN "version_backdrop_fade" numeric DEFAULT 85;
  ALTER TABLE "_about_page_v" ADD COLUMN "version_backdrop_area" "enum_backdrop_area" DEFAULT 'page';
  ALTER TABLE "_about_page_v" ADD COLUMN "version_backdrop_look" "enum_backdrop_look" DEFAULT 'theme';
  ALTER TABLE "_about_page_v" ADD COLUMN "version_backdrop_colour" varchar;
  ALTER TABLE "_about_page_v" ADD COLUMN "version_text_styles" jsonb;
  ALTER TABLE "_about_page_v" ADD COLUMN "version_search_title" varchar;
  ALTER TABLE "_about_page_v" ADD COLUMN "version_search_description" varchar;
  ALTER TABLE "portfolio_page" ADD COLUMN "group_word" varchar DEFAULT 'Group company';
  ALTER TABLE "portfolio_page" ADD COLUMN "partner_word" varchar DEFAULT 'Partner';
  ALTER TABLE "portfolio_page" ADD COLUMN "backdrop_photo_id" integer;
  ALTER TABLE "portfolio_page" ADD COLUMN "backdrop_fade" numeric DEFAULT 85;
  ALTER TABLE "portfolio_page" ADD COLUMN "backdrop_area" "enum_backdrop_area" DEFAULT 'page';
  ALTER TABLE "portfolio_page" ADD COLUMN "backdrop_look" "enum_backdrop_look" DEFAULT 'theme';
  ALTER TABLE "portfolio_page" ADD COLUMN "backdrop_colour" varchar;
  ALTER TABLE "portfolio_page" ADD COLUMN "text_styles" jsonb;
  ALTER TABLE "portfolio_page" ADD COLUMN "search_title" varchar;
  ALTER TABLE "portfolio_page" ADD COLUMN "search_description" varchar;
  ALTER TABLE "_portfolio_page_v" ADD COLUMN "version_group_word" varchar DEFAULT 'Group company';
  ALTER TABLE "_portfolio_page_v" ADD COLUMN "version_partner_word" varchar DEFAULT 'Partner';
  ALTER TABLE "_portfolio_page_v" ADD COLUMN "version_backdrop_photo_id" integer;
  ALTER TABLE "_portfolio_page_v" ADD COLUMN "version_backdrop_fade" numeric DEFAULT 85;
  ALTER TABLE "_portfolio_page_v" ADD COLUMN "version_backdrop_area" "enum_backdrop_area" DEFAULT 'page';
  ALTER TABLE "_portfolio_page_v" ADD COLUMN "version_backdrop_look" "enum_backdrop_look" DEFAULT 'theme';
  ALTER TABLE "_portfolio_page_v" ADD COLUMN "version_backdrop_colour" varchar;
  ALTER TABLE "_portfolio_page_v" ADD COLUMN "version_text_styles" jsonb;
  ALTER TABLE "_portfolio_page_v" ADD COLUMN "version_search_title" varchar;
  ALTER TABLE "_portfolio_page_v" ADD COLUMN "version_search_description" varchar;
  ALTER TABLE "media_page" ADD COLUMN "featured_label" varchar DEFAULT 'Featured';
  ALTER TABLE "media_page" ADD COLUMN "coming_soon" varchar DEFAULT 'Film coming soon';
  ALTER TABLE "media_page" ADD COLUMN "empty_gallery" varchar DEFAULT 'Photos and videos will appear here soon.';
  ALTER TABLE "media_page" ADD COLUMN "backdrop_photo_id" integer;
  ALTER TABLE "media_page" ADD COLUMN "backdrop_fade" numeric DEFAULT 85;
  ALTER TABLE "media_page" ADD COLUMN "backdrop_area" "enum_backdrop_area" DEFAULT 'page';
  ALTER TABLE "media_page" ADD COLUMN "backdrop_look" "enum_backdrop_look" DEFAULT 'theme';
  ALTER TABLE "media_page" ADD COLUMN "backdrop_colour" varchar;
  ALTER TABLE "media_page" ADD COLUMN "text_styles" jsonb;
  ALTER TABLE "media_page" ADD COLUMN "search_title" varchar;
  ALTER TABLE "media_page" ADD COLUMN "search_description" varchar;
  ALTER TABLE "_media_page_v" ADD COLUMN "version_featured_label" varchar DEFAULT 'Featured';
  ALTER TABLE "_media_page_v" ADD COLUMN "version_coming_soon" varchar DEFAULT 'Film coming soon';
  ALTER TABLE "_media_page_v" ADD COLUMN "version_empty_gallery" varchar DEFAULT 'Photos and videos will appear here soon.';
  ALTER TABLE "_media_page_v" ADD COLUMN "version_backdrop_photo_id" integer;
  ALTER TABLE "_media_page_v" ADD COLUMN "version_backdrop_fade" numeric DEFAULT 85;
  ALTER TABLE "_media_page_v" ADD COLUMN "version_backdrop_area" "enum_backdrop_area" DEFAULT 'page';
  ALTER TABLE "_media_page_v" ADD COLUMN "version_backdrop_look" "enum_backdrop_look" DEFAULT 'theme';
  ALTER TABLE "_media_page_v" ADD COLUMN "version_backdrop_colour" varchar;
  ALTER TABLE "_media_page_v" ADD COLUMN "version_text_styles" jsonb;
  ALTER TABLE "_media_page_v" ADD COLUMN "version_search_title" varchar;
  ALTER TABLE "_media_page_v" ADD COLUMN "version_search_description" varchar;
  ALTER TABLE "contact_page" ADD COLUMN "time_note" varchar DEFAULT 'local time';
  ALTER TABLE "contact_page" ADD COLUMN "form_words_name" varchar DEFAULT 'Full name';
  ALTER TABLE "contact_page" ADD COLUMN "form_words_email" varchar DEFAULT 'Email';
  ALTER TABLE "contact_page" ADD COLUMN "form_words_phone" varchar DEFAULT 'Phone';
  ALTER TABLE "contact_page" ADD COLUMN "form_words_subject" varchar DEFAULT 'Subject';
  ALTER TABLE "contact_page" ADD COLUMN "form_words_message" varchar DEFAULT 'Message';
  ALTER TABLE "contact_page" ADD COLUMN "form_words_optional" varchar DEFAULT '(optional)';
  ALTER TABLE "contact_page" ADD COLUMN "form_words_button" varchar DEFAULT 'Send message';
  ALTER TABLE "contact_page" ADD COLUMN "form_words_sending" varchar DEFAULT 'Sending…';
  ALTER TABLE "contact_page" ADD COLUMN "backdrop_photo_id" integer;
  ALTER TABLE "contact_page" ADD COLUMN "backdrop_fade" numeric DEFAULT 85;
  ALTER TABLE "contact_page" ADD COLUMN "backdrop_area" "enum_backdrop_area" DEFAULT 'page';
  ALTER TABLE "contact_page" ADD COLUMN "backdrop_look" "enum_backdrop_look" DEFAULT 'theme';
  ALTER TABLE "contact_page" ADD COLUMN "backdrop_colour" varchar;
  ALTER TABLE "contact_page" ADD COLUMN "text_styles" jsonb;
  ALTER TABLE "contact_page" ADD COLUMN "search_title" varchar;
  ALTER TABLE "contact_page" ADD COLUMN "search_description" varchar;
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_time_note" varchar DEFAULT 'local time';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_form_words_name" varchar DEFAULT 'Full name';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_form_words_email" varchar DEFAULT 'Email';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_form_words_phone" varchar DEFAULT 'Phone';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_form_words_subject" varchar DEFAULT 'Subject';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_form_words_message" varchar DEFAULT 'Message';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_form_words_optional" varchar DEFAULT '(optional)';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_form_words_button" varchar DEFAULT 'Send message';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_form_words_sending" varchar DEFAULT 'Sending…';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_backdrop_photo_id" integer;
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_backdrop_fade" numeric DEFAULT 85;
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_backdrop_area" "enum_backdrop_area" DEFAULT 'page';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_backdrop_look" "enum_backdrop_look" DEFAULT 'theme';
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_backdrop_colour" varchar;
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_text_styles" jsonb;
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_search_title" varchar;
  ALTER TABLE "_contact_page_v" ADD COLUMN "version_search_description" varchar;
  ALTER TABLE "privacy_page" ADD COLUMN "updated_words" varchar DEFAULT 'Last updated';
  ALTER TABLE "privacy_page" ADD COLUMN "backdrop_photo_id" integer;
  ALTER TABLE "privacy_page" ADD COLUMN "backdrop_fade" numeric DEFAULT 85;
  ALTER TABLE "privacy_page" ADD COLUMN "backdrop_area" "enum_backdrop_area" DEFAULT 'page';
  ALTER TABLE "privacy_page" ADD COLUMN "backdrop_look" "enum_backdrop_look" DEFAULT 'theme';
  ALTER TABLE "privacy_page" ADD COLUMN "backdrop_colour" varchar;
  ALTER TABLE "privacy_page" ADD COLUMN "text_styles" jsonb;
  ALTER TABLE "privacy_page" ADD COLUMN "search_title" varchar;
  ALTER TABLE "privacy_page" ADD COLUMN "search_description" varchar;
  ALTER TABLE "_privacy_page_v" ADD COLUMN "version_updated_words" varchar DEFAULT 'Last updated';
  ALTER TABLE "_privacy_page_v" ADD COLUMN "version_backdrop_photo_id" integer;
  ALTER TABLE "_privacy_page_v" ADD COLUMN "version_backdrop_fade" numeric DEFAULT 85;
  ALTER TABLE "_privacy_page_v" ADD COLUMN "version_backdrop_area" "enum_backdrop_area" DEFAULT 'page';
  ALTER TABLE "_privacy_page_v" ADD COLUMN "version_backdrop_look" "enum_backdrop_look" DEFAULT 'theme';
  ALTER TABLE "_privacy_page_v" ADD COLUMN "version_backdrop_colour" varchar;
  ALTER TABLE "_privacy_page_v" ADD COLUMN "version_text_styles" jsonb;
  ALTER TABLE "_privacy_page_v" ADD COLUMN "version_search_title" varchar;
  ALTER TABLE "_privacy_page_v" ADD COLUMN "version_search_description" varchar;
  ALTER TABLE "navigation" ADD COLUMN "contact_title" varchar DEFAULT 'Contact';
  ALTER TABLE "navigation" ADD COLUMN "offices_link" varchar DEFAULT 'All offices';
  ALTER TABLE "navigation" ADD COLUMN "privacy_link" varchar DEFAULT 'Privacy policy';
  ALTER TABLE "navigation" ADD COLUMN "text_styles" jsonb;
  ALTER TABLE "_navigation_v" ADD COLUMN "version_contact_title" varchar DEFAULT 'Contact';
  ALTER TABLE "_navigation_v" ADD COLUMN "version_offices_link" varchar DEFAULT 'All offices';
  ALTER TABLE "_navigation_v" ADD COLUMN "version_privacy_link" varchar DEFAULT 'Privacy policy';
  ALTER TABLE "_navigation_v" ADD COLUMN "version_text_styles" jsonb;
  ALTER TABLE "site_settings" ADD COLUMN "text_styles" jsonb;
  ALTER TABLE "site_settings" ADD COLUMN "not_found_eyebrow" varchar DEFAULT 'Page not found';
  ALTER TABLE "site_settings" ADD COLUMN "not_found_headline" varchar DEFAULT 'We could not find that page.';
  ALTER TABLE "site_settings" ADD COLUMN "not_found_text" varchar DEFAULT 'It may have moved when the website was updated.';
  ALTER TABLE "site_settings" ADD COLUMN "not_found_button" varchar DEFAULT 'Go to the home page';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_text_styles" jsonb;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_not_found_eyebrow" varchar DEFAULT 'Page not found';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_not_found_headline" varchar DEFAULT 'We could not find that page.';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_not_found_text" varchar DEFAULT 'It may have moved when the website was updated.';
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_not_found_button" varchar DEFAULT 'Go to the home page';
  ALTER TABLE "sectors_page" ADD CONSTRAINT "sectors_page_backdrop_photo_id_media_id_fk" FOREIGN KEY ("backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_sectors_page_v" ADD CONSTRAINT "_sectors_page_v_version_backdrop_photo_id_media_id_fk" FOREIGN KEY ("version_backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "sectors_page_backdrop_backdrop_photo_idx" ON "sectors_page" USING btree ("backdrop_photo_id");
  CREATE INDEX "sectors_page__status_idx" ON "sectors_page" USING btree ("_status");
  CREATE INDEX "_sectors_page_v_version_backdrop_version_backdrop_photo_idx" ON "_sectors_page_v" USING btree ("version_backdrop_photo_id");
  CREATE INDEX "_sectors_page_v_version_version__status_idx" ON "_sectors_page_v" USING btree ("version__status");
  CREATE INDEX "_sectors_page_v_created_at_idx" ON "_sectors_page_v" USING btree ("created_at");
  CREATE INDEX "_sectors_page_v_updated_at_idx" ON "_sectors_page_v" USING btree ("updated_at");
  CREATE INDEX "_sectors_page_v_latest_idx" ON "_sectors_page_v" USING btree ("latest");
  CREATE INDEX "_sectors_page_v_autosave_idx" ON "_sectors_page_v" USING btree ("autosave");
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_backdrop_photo_id_media_id_fk" FOREIGN KEY ("backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_page_v" ADD CONSTRAINT "_about_page_v_version_backdrop_photo_id_media_id_fk" FOREIGN KEY ("version_backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "portfolio_page" ADD CONSTRAINT "portfolio_page_backdrop_photo_id_media_id_fk" FOREIGN KEY ("backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_portfolio_page_v" ADD CONSTRAINT "_portfolio_page_v_version_backdrop_photo_id_media_id_fk" FOREIGN KEY ("version_backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media_page" ADD CONSTRAINT "media_page_backdrop_photo_id_media_id_fk" FOREIGN KEY ("backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_media_page_v" ADD CONSTRAINT "_media_page_v_version_backdrop_photo_id_media_id_fk" FOREIGN KEY ("version_backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "contact_page" ADD CONSTRAINT "contact_page_backdrop_photo_id_media_id_fk" FOREIGN KEY ("backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_contact_page_v" ADD CONSTRAINT "_contact_page_v_version_backdrop_photo_id_media_id_fk" FOREIGN KEY ("version_backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "privacy_page" ADD CONSTRAINT "privacy_page_backdrop_photo_id_media_id_fk" FOREIGN KEY ("backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_privacy_page_v" ADD CONSTRAINT "_privacy_page_v_version_backdrop_photo_id_media_id_fk" FOREIGN KEY ("version_backdrop_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "about_page_backdrop_backdrop_photo_idx" ON "about_page" USING btree ("backdrop_photo_id");
  CREATE INDEX "_about_page_v_version_backdrop_version_backdrop_photo_idx" ON "_about_page_v" USING btree ("version_backdrop_photo_id");
  CREATE INDEX "portfolio_page_backdrop_backdrop_photo_idx" ON "portfolio_page" USING btree ("backdrop_photo_id");
  CREATE INDEX "_portfolio_page_v_version_backdrop_version_backdrop_phot_idx" ON "_portfolio_page_v" USING btree ("version_backdrop_photo_id");
  CREATE INDEX "media_page_backdrop_backdrop_photo_idx" ON "media_page" USING btree ("backdrop_photo_id");
  CREATE INDEX "_media_page_v_version_backdrop_version_backdrop_photo_idx" ON "_media_page_v" USING btree ("version_backdrop_photo_id");
  CREATE INDEX "contact_page_backdrop_backdrop_photo_idx" ON "contact_page" USING btree ("backdrop_photo_id");
  CREATE INDEX "_contact_page_v_version_backdrop_version_backdrop_photo_idx" ON "_contact_page_v" USING btree ("version_backdrop_photo_id");
  CREATE INDEX "privacy_page_backdrop_backdrop_photo_idx" ON "privacy_page" USING btree ("backdrop_photo_id");
  CREATE INDEX "_privacy_page_v_version_backdrop_version_backdrop_photo_idx" ON "_privacy_page_v" USING btree ("version_backdrop_photo_id");

  -- The Sectors page has settings of its own now. Its words come over from the Portfolio page's settings. The old
  -- columns stay there on purpose: an older version of the website still works with this database after a rollback.
  INSERT INTO "sectors_page" ("eyebrow", "headline", "text", "_status", "updated_at", "created_at")
  SELECT "sectors_eyebrow", "sectors_headline", "sectors_text", "_status"::text::"enum_sectors_page_status", "updated_at", "created_at"
  FROM "portfolio_page" WHERE "sectors_headline" IS NOT NULL;
`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "sectors_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_sectors_page_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "sectors_page" CASCADE;
  DROP TABLE "_sectors_page_v" CASCADE;
  ALTER TABLE "about_page" DROP CONSTRAINT "about_page_backdrop_photo_id_media_id_fk";
  
  ALTER TABLE "_about_page_v" DROP CONSTRAINT "_about_page_v_version_backdrop_photo_id_media_id_fk";
  
  ALTER TABLE "portfolio_page" DROP CONSTRAINT "portfolio_page_backdrop_photo_id_media_id_fk";
  
  ALTER TABLE "_portfolio_page_v" DROP CONSTRAINT "_portfolio_page_v_version_backdrop_photo_id_media_id_fk";
  
  ALTER TABLE "media_page" DROP CONSTRAINT "media_page_backdrop_photo_id_media_id_fk";
  
  ALTER TABLE "_media_page_v" DROP CONSTRAINT "_media_page_v_version_backdrop_photo_id_media_id_fk";
  
  ALTER TABLE "contact_page" DROP CONSTRAINT "contact_page_backdrop_photo_id_media_id_fk";
  
  ALTER TABLE "_contact_page_v" DROP CONSTRAINT "_contact_page_v_version_backdrop_photo_id_media_id_fk";
  
  ALTER TABLE "privacy_page" DROP CONSTRAINT "privacy_page_backdrop_photo_id_media_id_fk";
  
  ALTER TABLE "_privacy_page_v" DROP CONSTRAINT "_privacy_page_v_version_backdrop_photo_id_media_id_fk";
  
  DROP INDEX "about_page_backdrop_backdrop_photo_idx";
  DROP INDEX "_about_page_v_version_backdrop_version_backdrop_photo_idx";
  DROP INDEX "portfolio_page_backdrop_backdrop_photo_idx";
  DROP INDEX "_portfolio_page_v_version_backdrop_version_backdrop_phot_idx";
  DROP INDEX "media_page_backdrop_backdrop_photo_idx";
  DROP INDEX "_media_page_v_version_backdrop_version_backdrop_photo_idx";
  DROP INDEX "contact_page_backdrop_backdrop_photo_idx";
  DROP INDEX "_contact_page_v_version_backdrop_version_backdrop_photo_idx";
  DROP INDEX "privacy_page_backdrop_backdrop_photo_idx";
  DROP INDEX "_privacy_page_v_version_backdrop_version_backdrop_photo_idx";
  ALTER TABLE "hero" DROP COLUMN "text_styles";
  ALTER TABLE "_hero_v" DROP COLUMN "version_text_styles";
  ALTER TABLE "home_facts" DROP COLUMN "text_styles";
  ALTER TABLE "_home_facts_v" DROP COLUMN "version_text_styles";
  ALTER TABLE "about_page" DROP COLUMN "backdrop_photo_id";
  ALTER TABLE "about_page" DROP COLUMN "backdrop_fade";
  ALTER TABLE "about_page" DROP COLUMN "backdrop_area";
  ALTER TABLE "about_page" DROP COLUMN "backdrop_look";
  ALTER TABLE "about_page" DROP COLUMN "backdrop_colour";
  ALTER TABLE "about_page" DROP COLUMN "text_styles";
  ALTER TABLE "about_page" DROP COLUMN "search_title";
  ALTER TABLE "about_page" DROP COLUMN "search_description";
  ALTER TABLE "_about_page_v" DROP COLUMN "version_backdrop_photo_id";
  ALTER TABLE "_about_page_v" DROP COLUMN "version_backdrop_fade";
  ALTER TABLE "_about_page_v" DROP COLUMN "version_backdrop_area";
  ALTER TABLE "_about_page_v" DROP COLUMN "version_backdrop_look";
  ALTER TABLE "_about_page_v" DROP COLUMN "version_backdrop_colour";
  ALTER TABLE "_about_page_v" DROP COLUMN "version_text_styles";
  ALTER TABLE "_about_page_v" DROP COLUMN "version_search_title";
  ALTER TABLE "_about_page_v" DROP COLUMN "version_search_description";
  ALTER TABLE "portfolio_page" DROP COLUMN "group_word";
  ALTER TABLE "portfolio_page" DROP COLUMN "partner_word";
  ALTER TABLE "portfolio_page" DROP COLUMN "backdrop_photo_id";
  ALTER TABLE "portfolio_page" DROP COLUMN "backdrop_fade";
  ALTER TABLE "portfolio_page" DROP COLUMN "backdrop_area";
  ALTER TABLE "portfolio_page" DROP COLUMN "backdrop_look";
  ALTER TABLE "portfolio_page" DROP COLUMN "backdrop_colour";
  ALTER TABLE "portfolio_page" DROP COLUMN "text_styles";
  ALTER TABLE "portfolio_page" DROP COLUMN "search_title";
  ALTER TABLE "portfolio_page" DROP COLUMN "search_description";
  ALTER TABLE "_portfolio_page_v" DROP COLUMN "version_group_word";
  ALTER TABLE "_portfolio_page_v" DROP COLUMN "version_partner_word";
  ALTER TABLE "_portfolio_page_v" DROP COLUMN "version_backdrop_photo_id";
  ALTER TABLE "_portfolio_page_v" DROP COLUMN "version_backdrop_fade";
  ALTER TABLE "_portfolio_page_v" DROP COLUMN "version_backdrop_area";
  ALTER TABLE "_portfolio_page_v" DROP COLUMN "version_backdrop_look";
  ALTER TABLE "_portfolio_page_v" DROP COLUMN "version_backdrop_colour";
  ALTER TABLE "_portfolio_page_v" DROP COLUMN "version_text_styles";
  ALTER TABLE "_portfolio_page_v" DROP COLUMN "version_search_title";
  ALTER TABLE "_portfolio_page_v" DROP COLUMN "version_search_description";
  ALTER TABLE "media_page" DROP COLUMN "featured_label";
  ALTER TABLE "media_page" DROP COLUMN "coming_soon";
  ALTER TABLE "media_page" DROP COLUMN "empty_gallery";
  ALTER TABLE "media_page" DROP COLUMN "backdrop_photo_id";
  ALTER TABLE "media_page" DROP COLUMN "backdrop_fade";
  ALTER TABLE "media_page" DROP COLUMN "backdrop_area";
  ALTER TABLE "media_page" DROP COLUMN "backdrop_look";
  ALTER TABLE "media_page" DROP COLUMN "backdrop_colour";
  ALTER TABLE "media_page" DROP COLUMN "text_styles";
  ALTER TABLE "media_page" DROP COLUMN "search_title";
  ALTER TABLE "media_page" DROP COLUMN "search_description";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_featured_label";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_coming_soon";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_empty_gallery";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_backdrop_photo_id";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_backdrop_fade";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_backdrop_area";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_backdrop_look";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_backdrop_colour";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_text_styles";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_search_title";
  ALTER TABLE "_media_page_v" DROP COLUMN "version_search_description";
  ALTER TABLE "contact_page" DROP COLUMN "time_note";
  ALTER TABLE "contact_page" DROP COLUMN "form_words_name";
  ALTER TABLE "contact_page" DROP COLUMN "form_words_email";
  ALTER TABLE "contact_page" DROP COLUMN "form_words_phone";
  ALTER TABLE "contact_page" DROP COLUMN "form_words_subject";
  ALTER TABLE "contact_page" DROP COLUMN "form_words_message";
  ALTER TABLE "contact_page" DROP COLUMN "form_words_optional";
  ALTER TABLE "contact_page" DROP COLUMN "form_words_button";
  ALTER TABLE "contact_page" DROP COLUMN "form_words_sending";
  ALTER TABLE "contact_page" DROP COLUMN "backdrop_photo_id";
  ALTER TABLE "contact_page" DROP COLUMN "backdrop_fade";
  ALTER TABLE "contact_page" DROP COLUMN "backdrop_area";
  ALTER TABLE "contact_page" DROP COLUMN "backdrop_look";
  ALTER TABLE "contact_page" DROP COLUMN "backdrop_colour";
  ALTER TABLE "contact_page" DROP COLUMN "text_styles";
  ALTER TABLE "contact_page" DROP COLUMN "search_title";
  ALTER TABLE "contact_page" DROP COLUMN "search_description";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_time_note";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_form_words_name";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_form_words_email";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_form_words_phone";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_form_words_subject";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_form_words_message";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_form_words_optional";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_form_words_button";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_form_words_sending";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_backdrop_photo_id";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_backdrop_fade";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_backdrop_area";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_backdrop_look";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_backdrop_colour";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_text_styles";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_search_title";
  ALTER TABLE "_contact_page_v" DROP COLUMN "version_search_description";
  ALTER TABLE "privacy_page" DROP COLUMN "updated_words";
  ALTER TABLE "privacy_page" DROP COLUMN "backdrop_photo_id";
  ALTER TABLE "privacy_page" DROP COLUMN "backdrop_fade";
  ALTER TABLE "privacy_page" DROP COLUMN "backdrop_area";
  ALTER TABLE "privacy_page" DROP COLUMN "backdrop_look";
  ALTER TABLE "privacy_page" DROP COLUMN "backdrop_colour";
  ALTER TABLE "privacy_page" DROP COLUMN "text_styles";
  ALTER TABLE "privacy_page" DROP COLUMN "search_title";
  ALTER TABLE "privacy_page" DROP COLUMN "search_description";
  ALTER TABLE "_privacy_page_v" DROP COLUMN "version_updated_words";
  ALTER TABLE "_privacy_page_v" DROP COLUMN "version_backdrop_photo_id";
  ALTER TABLE "_privacy_page_v" DROP COLUMN "version_backdrop_fade";
  ALTER TABLE "_privacy_page_v" DROP COLUMN "version_backdrop_area";
  ALTER TABLE "_privacy_page_v" DROP COLUMN "version_backdrop_look";
  ALTER TABLE "_privacy_page_v" DROP COLUMN "version_backdrop_colour";
  ALTER TABLE "_privacy_page_v" DROP COLUMN "version_text_styles";
  ALTER TABLE "_privacy_page_v" DROP COLUMN "version_search_title";
  ALTER TABLE "_privacy_page_v" DROP COLUMN "version_search_description";
  ALTER TABLE "navigation" DROP COLUMN "contact_title";
  ALTER TABLE "navigation" DROP COLUMN "offices_link";
  ALTER TABLE "navigation" DROP COLUMN "privacy_link";
  ALTER TABLE "navigation" DROP COLUMN "text_styles";
  ALTER TABLE "_navigation_v" DROP COLUMN "version_contact_title";
  ALTER TABLE "_navigation_v" DROP COLUMN "version_offices_link";
  ALTER TABLE "_navigation_v" DROP COLUMN "version_privacy_link";
  ALTER TABLE "_navigation_v" DROP COLUMN "version_text_styles";
  ALTER TABLE "site_settings" DROP COLUMN "text_styles";
  ALTER TABLE "site_settings" DROP COLUMN "not_found_eyebrow";
  ALTER TABLE "site_settings" DROP COLUMN "not_found_headline";
  ALTER TABLE "site_settings" DROP COLUMN "not_found_text";
  ALTER TABLE "site_settings" DROP COLUMN "not_found_button";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_text_styles";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_not_found_eyebrow";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_not_found_headline";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_not_found_text";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_not_found_button";
  DROP TYPE "public"."enum_backdrop_area";
  DROP TYPE "public"."enum_backdrop_look";
  DROP TYPE "public"."enum_sectors_page_status";
  DROP TYPE "public"."enum__sectors_page_v_version_status";`)
}
