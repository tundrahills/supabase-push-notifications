<script setup lang="ts">
const { sendPushNotification } = usePush();
import { useClipboard } from "@vueuse/core";
const { copy, copied } = useClipboard();
const toast = useToast();
const notification = reactive({
  title: "",
  message: "",
  supabaseServiceKey: "",
});
const curl = computed(() => {
  return `curl 'http://localhost:54321/functions/v1/send-push' \
  --compressed \
  -X POST \
  -H 'Accept: */*' \
  -H 'authorization: Bearer ${notification.supabaseServiceKey}' \
  -H 'content-type: application/json' \
  --data-raw '{"messageTitle":"${notification.title}","messageBody":"${notification.message}"}'
`;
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

function copyCurl() {
  copy(curl.value);
  toast.add({
    title: "Info",
    description: "cURL request copied to keyboard",
    color: "success",
  });
}
</script>
<template>
  <div
    class="sm:flex-1 flex flex-col sm:justify-center sm:mx-[80px] xl:mx-[200px] sm:items-center h-full p-4 sm:p-0"
  >
    <div
      class="border bg-white rounded-xl p-6 border-gray-200 flex flex-col sm:block sm:max-w-[1920px] w-full h-full sm:h-auto"
    >
      <div class="flex flex-col sm:flex-row sm:w-full">
        <ol class="list-decimal text-md space-y-2 pl-6 sm:my-auto sm:w-2/5">
          <li>Enable notifications using the button in the top right</li>
          <li>
            Enter a title and message for your push notification in the
            <b>Title</b> and <b>Message</b> fields
          </li>
          <li>
            Get the Supabase service key from the dashboard and paste it in the
            <b>Supabase Service Key</b> field
          </li>
        </ol>
        <USeparator orientation="vertical" class="h-48 m-8 hidden sm:inline" />
        <USeparator orientation="horizontal" class="sm:hidden py-5" />
        <UForm class="space-y-4 sm:my-auto sm:w-3/5" @submit="onSubmit">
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
        </UForm>
      </div>
      <div class="flex justify-end space-x-2 ml-auto mt-auto sm:mt-0">
        <UButton
          @click="copyCurl"
          color="neutral"
          variant="outline"
          label="Copy cURL"
          class="float-right"
          size="lg"
        />
        <UButton
          @click="onSubmit"
          type="submit"
          label="Submit"
          loading-auto
          class="float-right"
          size="lg"
        />
      </div>
    </div>
  </div>
</template>
