<script setup lang="ts">
const toast = useToast();
const { subscribe, unsubscribe, isSubscribed } = usePush();
const icon = computed(() =>
  isSubscribed.value ? "tabler:bell" : "tabler:bell-off",
);

const enableNotifications = async () => {
  if (isSubscribed.value) {
    try {
      await unsubscribe();
    } catch (err) {
      toast.add({ title: "Failed to unsubscribe from notifications" + err });
      return;
    }
    toast.add({ title: "You have unsubscribed from notifications." });
    return;
  }
  try {
    await subscribe();
    if (isSubscribed.value) {
      toast.add({ title: "You have subscribed to notifications." });
      return;
    } else {
      toast.add({ title: "Failed to subscribe to notifications." });
    }
  } catch (err) {
    console.error("Subscription failed:", err);
  }
};
</script>
<template>
  <UButton
    :icon="icon"
    size="xl"
    class="justify-center"
    @click="enableNotifications"
    loading-auto
  />
</template>
<style lang="css"></style>
