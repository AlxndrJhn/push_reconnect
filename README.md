<!--
  - SPDX-FileCopyrightText: 2026 Alex
  - SPDX-License-Identifier: AGPL-3.0-or-later
-->
# Push Reconnect

An unofficial add-on for the [Client Push](https://github.com/nextcloud/notify_push) app of Nextcloud. Open Nextcloud tabs can lose their push connection for good, for example when the server restarts. Notifications then arrive up to 15 minutes late until you reload the page. With this app such tabs reconnect within a minute.

## Install

You need Nextcloud 32 to 35 with the Client Push app.

1. Download `push_reconnect.tar.gz` from the [releases](https://github.com/AlxndrJhn/push_reconnect/releases).
2. Unpack it into the `custom_apps` (or `apps`) folder of your Nextcloud.
3. Enable **Push Reconnect** in the app settings, or run `occ app:enable push_reconnect`.

Its files are not modified, so its updates work as usual.

## How it works

The browser library [@nextcloud/notify_push](https://github.com/nextcloud-libraries/nextcloud-notify_push) requests a login token before it connects. If that request fails, it never tries again.

The app loads a [small script](js/main.js) on every page. It checks the connection every 10 seconds. If it was unusable for 30 seconds, the script resets the state of the library and sends the event that the library uses to reconnect when the browser is online again.

## Development

```
npm test          # unit tests, no dependencies needed
npm run package   # creates build/push_reconnect.tar.gz
```

