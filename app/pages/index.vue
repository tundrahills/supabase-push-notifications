<script setup lang="ts">
const title: Ref<string> = ref("");
const message: Ref<string> = ref("");

const notification = reactive({
  title: undefined,
  message: undefined,
});

function onSubmit() {
  return;
}
</script>
<template>
  <div class="flex min-h-screen items-center justify-center">
    <UCard>
      <div class="flex">
        <div class="mt-auto mb-auto w-full">
          <div>Notification button</div>
          <NotificationSubscriptionButton class="w-full" />
        </div>
        <USeparator orientation="vertical" class="h-48 m-8" />
        <div class="mt-auto mb-auto w-full">
          <UForm class="space-y-4 w-[80vh]" @submit="onSubmit">
            <UFormField label="Title" name="title" class="w-full">
              <UInput v-model="notification.title" class="w-full" />
            </UFormField>

            <UFormField label="Message" name="Message" class="w-full">
              <UInput
                v-model="notification.message"
                type="password"
                class="w-full"
              />
            </UFormField>

            <UButton type="submit" class="float-right"> Submit </UButton>
          </UForm>
        </div>
      </div>
    </UCard>
    <Placeholder class="h-32" />
  </div>
</template>
