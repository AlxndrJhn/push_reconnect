/**
 * SPDX-FileCopyrightText: 2026 Alex
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

/*
 * @nextcloud/notify_push sets `window._notify_push_ws = true` while it requests a
 * login token. If that request fails, for example because the server restarts, the
 * value stays `true` and the library never tries again.
 *
 * If the connection was unusable for a while, this script clears that value and
 * emits the `networkOnline` event, on which the library connects again.
 */
(function() {
	'use strict'

	const CHECK_INTERVAL = 10000
	const STUCK_AFTER = 30000
	let badSince = null

	/**
	 * @param {WebSocket|boolean|null|undefined} socket The connection or `true` while connecting
	 * @return {boolean} If it cannot receive anything
	 */
	function isUnusable(socket) {
		if (socket === true || socket === null) {
			return true
		}
		return typeof socket === 'object' && (socket.readyState === 2 || socket.readyState === 3) // closing or closed
	}

	/**
	 * @return {boolean} If the page uses push, the browser is online and there is no usable connection
	 */
	function isDisconnected() {
		return window._notify_push_listeners !== undefined
			&& Boolean(window._notify_push_available)
			&& window._notify_push_online !== false
			&& navigator.onLine !== false
			&& isUnusable(window._notify_push_ws)
	}

	function reconnect() {
		const bus = window._nc_event_bus
		if (typeof bus?.emit === 'function') {
			console.info('push_reconnect: push connection is stuck, reconnecting')
			window._notify_push_ws = null
			window._notify_push_ready = false
			bus.emit('networkOnline', { success: true })
		} else if (document.hidden) {
			console.info('push_reconnect: push connection is stuck, reloading the hidden tab')
			window.location.reload()
		}
	}

	setInterval(() => {
		if (!isDisconnected()) {
			badSince = null
			return
		}
		badSince ??= Date.now()
		if (Date.now() - badSince >= STUCK_AFTER) {
			badSince = null
			reconnect()
		}
	}, CHECK_INTERVAL)
})()
