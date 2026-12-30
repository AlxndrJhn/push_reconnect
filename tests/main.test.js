/**
 * SPDX-FileCopyrightText: 2026 Alex
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { test } = require('node:test')
const vm = require('node:vm')

const script = readFileSync(join(__dirname, '../js/main.js'), 'utf8')

/** Run the script in a fake page */
function load(state = {}, { online = true, hidden = false, bus = true } = {}) {
	const page = { now: 0, events: [], reloads: 0 }
	const window = {
		_notify_push_listeners: {},
		_notify_push_available: true,
		_notify_push_ws: true,
		location: { reload: () => page.reloads++ },
		...(bus && { _nc_event_bus: { emit: (name) => page.events.push(name) } }),
		...state,
	}
	let check
	vm.runInNewContext(script, {
		window,
		document: { hidden },
		navigator: { onLine: online },
		Date: { now: () => page.now },
		console: { info() {} },
		setInterval: (handler, interval) => { check = () => { page.now += interval; handler() } },
	})
	page.window = window
	page.wait = (seconds) => { for (let i = 0; i < seconds / 10; i++) check() }
	return page
}

test('reconnects when connecting is stuck', () => {
	const page = load()
	page.wait(30)
	assert.deepEqual(page.events, [])
	page.wait(10)
	assert.deepEqual(page.events, ['networkOnline'])
	assert.equal(page.window._notify_push_ws, null)
})

test('tries again when it is still stuck', () => {
	const page = load()
	page.wait(80)
	assert.equal(page.events.length, 2)
})

test('reconnects a closed socket', () => {
	const page = load({ _notify_push_ws: { readyState: 3 } })
	page.wait(40)
	assert.equal(page.events.length, 1)
})

test('starts to count again after a working connection', () => {
	const page = load()
	page.wait(30)
	page.window._notify_push_ws = { readyState: 1 }
	page.wait(10)
	page.window._notify_push_ws = true
	page.wait(30)
	assert.deepEqual(page.events, [])
})

test('does nothing when connected, offline or without push', () => {
	for (const page of [
		load({ _notify_push_ws: { readyState: 1 } }),
		load({ _notify_push_ws: { readyState: 0 } }),
		load({ _notify_push_listeners: undefined }),
		load({ _notify_push_available: false }),
		load({ _notify_push_online: false }),
		load({}, { online: false }),
	]) {
		page.wait(120)
		assert.deepEqual(page.events, [])
	}
})

test('without the event bus reloads only hidden tabs', () => {
	const hidden = load({}, { bus: false, hidden: true })
	hidden.wait(40)
	assert.equal(hidden.reloads, 1)
	const visible = load({}, { bus: false })
	visible.wait(40)
	assert.equal(visible.reloads, 0)
})
