import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { RuntimeConfig } from "nuxt/schema";

export const usePush = () => {
  const client: SupabaseClient = useSupabaseClient();
  const config: RuntimeConfig = useRuntimeConfig();
  const isSubscribed: Ref<boolean> = ref(false);

  //////////////////////////////////////////////////////////////////////
  // Check if /sw.js is running because notifs don't work without it  //
  //////////////////////////////////////////////////////////////////////

  if (typeof window !== "undefined" && "serviceWorker" in navigator) {
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => {
        isSubscribed.value = !!sub;
      });
  }

  //////////////////////////////////////////////////////////////////////
  // Public subscribe and unsubscribe to push notifications functions //
  //////////////////////////////////////////////////////////////////////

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

    const vapidPublicKey: string = config.public.vapidPublicKey;
    console.log(vapidPublicKey);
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

  const unsubscribe = async () => {
    const swReg = await navigator.serviceWorker.ready;
    const subscription = await swReg.pushManager.getSubscription();
    if (!subscription) {
      console.log("Push subscription not found");
      isSubscribed.value = false;
      return;
    }
    const unsubscribed = await subscription.unsubscribe();
    if (unsubscribed) {
      isSubscribed.value = false;
      console.log("Push subscription removed");
    } else {
      console.warn("Failed to unsubscribe from push");
    }

    // Unregister the service worker because the user shouldn't receive notifications anymore
    const registrations = await navigator.serviceWorker.getRegistrations();
    for (const reg of registrations) {
      if (reg.active?.scriptURL.endsWith("/sw.js")) {
        await reg.unregister();
        console.log("Unregistered /sw.js service worker.");
      }
    }
  };

  //////////////////////////////////////////////////////////////////////
  //                      Database functions                          //
  //////////////////////////////////////////////////////////////////////

  async function saveSubscription(
    endpoint: string,
    p256dh: string,
    auth: string,
  ): Promise<void> {
    const { error } = await client.from("notification_subscriptions").insert([
      {
        endpoint: endpoint,
        p256dh: p256dh,
        auth: auth,
      },
    ]);
  }

  //////////////////////////////////////////////////////////////////////
  //                      Supabase functions                          //
  //////////////////////////////////////////////////////////////////////
  async function sendPushNotification(
    title: string,
    message: string,
    supabaseServiceKey: string,
  ): Promise<string> {
    const { data, error } = await client.functions.invoke("send-push", {
      body: {
        messageTitle: title,
        messageBody: message,
      },
      headers: {
        Authorization: `Bearer ${supabaseServiceKey}`,
      },
    });

    return error;
  }

  return {
    subscribe,
    unsubscribe,
    sendPushNotification,
    isSubscribed,
  };
};
