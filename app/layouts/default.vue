<template>
  <div class="min-h-dvh flex flex-col">
    <UDashboardNavbar title="Supabase push notifications">
      <template #right>
        <NotificationSubscriptionButton class="w-full" />
      </template>
    </UDashboardNavbar>
    <main class="flex-1 flex flex-col">
      <slot />
    </main>
  </div>
</template>
