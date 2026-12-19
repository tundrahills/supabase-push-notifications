import type { SupabaseClient, User } from "@supabase/supabase-js";

export const usePush = () => {
  const client: SupabaseClient = useSupabaseClient();

  async function saveSubscription(
    endpoint: string,
    p256dh: string,
    auth: string,
  ): Promise<void> {
    const { error } = await client.from("notification_subscriptions").insert([
      {
        endpoint: endpoint,
        p2q56dh: p256dh,
        auth: auth,
        user_id: null,
      },
    ]);
  }

  return {
    saveSubscription,
  };
};
