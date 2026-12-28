# supabase-pwa-notifications

A project that uses Nuxt 4 and Supabase to demonstrate standalone push notifications, for PWAs and other such use cases.

## Prerequisites

- [Docker Engine](https://docs.docker.com/engine/install/)
- [Docker Compose](https://docs.docker.com/compose/install/)
- [Node.js/npm](https://nodejs.org/)

## Setup

We'll begin by setting the active directory to the project, and downloading dependencies with npm:

```bash
# Clone the repository
git clone https://codeberg.org/tundrahills/supabase-push-notifications.git

# Navigate to the project directory
cd supabase-push-notifications

# Install dependencies
npm install
```

Now you will need to start Supabase. Make sure you installed the Docker prerequisities mentioned in the [Prerequisites](##prerequisities) section:

```shell
# Start Supabase locally
npx supabase start
```

This should hopefully go smoothly, but in case it doesn't you can refer to the [Supabase Local Development Guide](https://supabase.com/docs/guides/local-development) to help get it up and running.

### Environment Variables

Now you should create a two .env files and set the environment variables:

| Variable                       | Location                   | Description                                                                                                                                       |
| ------------------------------ | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NUXT_PUBLIC_SUPABASE_KEY`     | `/.env`                    | Can be copied from dashboard in Supabase studio (or in console output) by searching "Get API Keys..." then under "Copy publishable key"           |
| `NUXT_PUBLIC_SUPABASE_URL`     | `/.env`                    | This is the project URL, not Studio. You can usually find it in the console output after starting Supabase; it's usually port 54321 on localhost. |
| `NUXT_VAPID_PRIVATE_KEY`       | `/.env`                    | Obtained by running `npx web-push generate-vapid-keys` in terminal.                                                                               |
| `NUXT_PUBLIC_VAPID_PUBLIC_KEY` | `/.env`                    | Obtained by running `npx web-push generate-vapid-keys` in terminal.                                                                               |
| `VAPID_PRIVATE_KEY`            | `/supabase/functions/.env` | Same as NUXT_VAPID_PRIVATE_KEY                                                                                                                    |
| `VAPID_PUBLIC_KEY`             | `/supabase/functions/.env` | Same as NUXT_VAPID_PUBLIC_KEY                                                                                                                     |

### Running the apps

Now you can start up the web app, and serve the Supabase edge function so that you can reach the endpoint:

```bash
# Run the web app
npm run dev

# Serve the functions
npx supabase functions serve
```

The project should now be fully set up and ready to use. Please note, on versions of Linux with SELinux enabled, I've encountered issues
related to Supabase. For some advice on solving these, check the [Debugging](##Debugging) section.

## Usage

The basic idea behind this project is these things:

1. A **composable** [usePush](./app/composables/usePush.ts) which handles subscriptions, unsubscriptions, and push subscription data to Supabase
2. A **table in Supabase** which stores _endpoint_, _p256dh_, _auth_ required for Subscriptions to function
3. A **Supabase edge function** that can be called to sell notifications to all subscribers in the table
4. A **component** [NotificationSubscriptionButton](./app/components/NotificationSubscriptionButton.vue) which is a button that interacts with usePush to subscribe and unsubscribe

These can be experimented with and used in other projects. Alternatively, you can test subscribing and sending notifications
using the built-in UI provided in this project. All you need is your Supabase Service Key which can be obtained from
Supabase Studio.

## Debugging

While testing this on Linux, I encountered and issue when trying to run `npx supabase functions serve` where the agent was not able to spin up. For my use case, running the following command on the functions directory seemed to fix the issue:

```bash
sudo chcon -Rt container_file_t .
```

As always, attempt this fix at your own discression. It worked for my system, but it might not be ideal for yours!

## Warning and Disclaimer

This project is currently under development and **experimental**. It is provided as a proof-of-concept of how standalone push notifications could work in Supabase and Nuxt 4. Using this code outside of an **experimental** context (such as in a production environment) is done at your own risk and is your own responsibility.
