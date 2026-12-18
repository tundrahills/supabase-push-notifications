<script setup lang="ts">
const isSupported: Ref<boolean> = ref(true);
const isSubscribed: Ref<boolean> = ref(true);
</script>
<template>
  <button
    class="subscribe-button"
    v-if="isSupported"
    color="blue"
    @click="isSubscribed = !isSubscribed"
  >
    <IconBell v-if="isSubscribed" />
    <IconBellOff v-else />
  </button>
</template>
<style lang="css">
.subscribe-button {
  justify-content: center;
  align-items: center;
  padding: 0.5rem;
  line-height: 1;
  aspect-ratio: 1 / 1;
  max-width: 3rem;
}
</style>
