<!--
  - SPDX-FileCopyrightText: 2026 Alex
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->
# Push Reconnect

An unofficial add-on for the [Client Push](https://github.com/nextcloud/notify_push) app of Nextcloud. Open Nextcloud tabs can lose their push connection for good, for example when the server restarts. Notifications then arrive up to 15 minutes late until you reload the page. With this app such tabs reconnect within a minute.

You no longer need this app once the browser library of Client Push has fixed the second problem in [nextcloud-libraries/notify_push-client#76](https://github.com/nextcloud-libraries/notify_push-client/issues/76) and your apps use the fixed version.

## Install

You need Nextcloud 32 to 35 with the Client Push app.

1. Download `push_reconnect.tar.gz` from the [releases](https://github.com/AlxndrJhn/push_reconnect/releases).
2. Unpack it into the `custom_apps` (or `apps`) folder of your Nextcloud.
3. Click your profile picture in the top right corner and open **Apps**.

   <img src="docs/apps-menu.png" alt="Profile menu of Nextcloud with the entry Apps highlighted" width="307">

4. Choose **Disabled apps** in the sidebar and click **Enable** next to **Push Reconnect**.

   <img src="docs/enable.png" alt="Apps page with Disabled apps and the button Enable of Push Reconnect highlighted" width="700">

Instead of steps 3 and 4 you can run `occ app:enable push_reconnect`.

Its files are not modified, so its updates work as usual.

## Uninstall

1. Open **Apps** as above, choose **Active apps** and click **Disable** next to **Push Reconnect**.
2. Choose **Disabled apps**, open the **…** menu next to **Push Reconnect** and click **Remove**.

   <img src="docs/remove.png" alt="Menu of Push Reconnect on the Apps page with the entry Remove highlighted" width="700">

Instead you can run `occ app:remove push_reconnect`. Open tabs use the app until you reload them.

## How it works

The browser library [@nextcloud/notify_push](https://github.com/nextcloud-libraries/notify_push-client) requests a login token before it connects. If that request fails, it never tries again.

The app loads a [small script](js/main.js) on every page. It checks the connection every 10 seconds. If it was unusable for 30 seconds, the script resets the state of the library and sends the event that the library uses to reconnect when the browser is online again.

## Development

```
npm test          # unit tests, no dependencies needed
npm run package   # creates build/push_reconnect.tar.gz
```

