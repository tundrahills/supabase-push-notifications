
  create table "public"."notification_subscriptions" (
    "created_at" timestamp with time zone not null default now(),
    "endpoint" text not null,
    "p256dh" text,
    "auth" text
      );


CREATE UNIQUE INDEX notification_subscriptions_pkey ON public.notification_subscriptions USING btree (endpoint);

alter table "public"."notification_subscriptions" add constraint "notification_subscriptions_pkey" PRIMARY KEY using index "notification_subscriptions_pkey";

grant delete on table "public"."notification_subscriptions" to "anon";

grant insert on table "public"."notification_subscriptions" to "anon";

grant references on table "public"."notification_subscriptions" to "anon";

grant select on table "public"."notification_subscriptions" to "anon";

grant trigger on table "public"."notification_subscriptions" to "anon";

grant truncate on table "public"."notification_subscriptions" to "anon";

grant update on table "public"."notification_subscriptions" to "anon";

grant delete on table "public"."notification_subscriptions" to "authenticated";

grant insert on table "public"."notification_subscriptions" to "authenticated";

grant references on table "public"."notification_subscriptions" to "authenticated";

grant select on table "public"."notification_subscriptions" to "authenticated";

grant trigger on table "public"."notification_subscriptions" to "authenticated";

grant truncate on table "public"."notification_subscriptions" to "authenticated";

grant update on table "public"."notification_subscriptions" to "authenticated";

grant delete on table "public"."notification_subscriptions" to "service_role";

grant insert on table "public"."notification_subscriptions" to "service_role";

grant references on table "public"."notification_subscriptions" to "service_role";

grant select on table "public"."notification_subscriptions" to "service_role";

grant trigger on table "public"."notification_subscriptions" to "service_role";

grant truncate on table "public"."notification_subscriptions" to "service_role";

grant update on table "public"."notification_subscriptions" to "service_role";


