import tailwindcss from "@tailwindcss/vite";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: ["@nuxtjs/supabase", "@nuxt/icon", "@nuxt/ui"],
  css: ["~/assets/css/main.css"],
  runtimeConfig: {
    vapidPrivateKey: "",
    public: {
      vapidPublicKey: "",
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  supabase: {
    redirect: false,
  },
});
