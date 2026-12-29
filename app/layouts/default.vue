<template>
  <div class="h-dvh flex flex-col">
    <UDashboardNavbar title="Supabase push notifications">
      <template #right>
        <NotificationSubscriptionButton class="w-full" />
      </template>
    </UDashboardNavbar>
    <main class="sm:flex-1 flex flex-col h-full w-full">
      <slot />
    </main>
  </div>
</template>
