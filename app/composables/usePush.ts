import type { SupabaseClient, User } from "@supabase/supabase-js";

export const usePush = () => {
  const client: SupabaseClient = useSupabaseClient();
  const isSubscribed: Ref<boolean> = ref(false);

  const subscribe = async () => {
    const swReg = await navigator.serviceWorker.register("/sw.js");
    const permission = await Notification.requestPermission();
    if (permission !== "granted") throw new Error("Notifications denied");
    const subscription = await swReg.pushManager.getSubscription();
    isSubscribed.value = !!subscription;

    if (isSubscribed.value) {
      console.log("User is already subscribed");
      return;
    }

    const vapidPublicKey: string = useRuntimeConfig().public.vapidPublicKey;
    const convertedKey = urlBase64ToUint8Array(vapidPublicKey);
    const newSubscription = await swReg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: convertedKey,
    });

    const rawKeys = {
      p256dh: base64UrlEncode(newSubscription.getKey("p256dh")!),
      auth: base64UrlEncode(newSubscription.getKey("auth")!),
    };
    const endpoint: string = newSubscription.endpoint;
    const p256dh: string = rawKeys.p256dh;
    const auth: string = rawKeys.auth;
    isSubscribed.value = true;

    await saveSubscription(endpoint, p256dh, auth);
  };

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
    subscribe,
    saveSubscription,
  };
};
