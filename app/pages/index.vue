<script setup lang="ts">
const { sendPushNotification } = usePush();
const toast = useToast();
const notification = reactive({
  title: "",
  message: "",
  supabaseServiceKey: "",
});

async function onSubmit() {
  const errorMsg = await sendPushNotification(
    notification.title,
    notification.message,
    notification.supabaseServiceKey,
  );

  if (errorMsg)
    toast.add({
      title: "Error",
      description: `${errorMsg}`,
      color: "error",
      icon: "tabler:alert-circle",
    });
}
</script>
<template>
  <div class="flex-1 flex items-center justify-center">
    <UCard>
      <div class="flex">
        <div class="mt-auto mb-auto w-full">
          <ol class="list-decimal space-y-2 pl-6">
            <li>Enable notifications using the button in the top right</li>
            <li>
              Enter a title and message for your push notification using the
              form to the right
            </li>
            <li>
              Get the Supabase service key from the dashboard and paste it in
              the field to the right
            </li>
          </ol>
        </div>
        <USeparator orientation="vertical" class="h-48 m-8" />
        <div class="mt-auto mb-auto w-full">
          <UForm class="space-y-4 min-w-120" @submit="onSubmit">
            <UFormField label="Title" name="title" class="w-full">
              <UInput v-model="notification.title" class="w-full" />
            </UFormField>

            <UFormField label="Message" name="Message" class="w-full">
              <UInput v-model="notification.message" class="w-full" />
            </UFormField>

            <UFormField
              label="Supabase Service Key"
              name="SupabaseServiceKey"
              class="w-full"
            >
              <UInput
                v-model="notification.supabaseServiceKey"
                type="password"
                class="w-full"
              />
            </UFormField>

            <UButton
              type="submit"
              label="Submit"
              loading-auto
              class="float-right"
            >
            </UButton>
          </UForm>
        </div>
      </div>
    </UCard>
  </div>
</template>
