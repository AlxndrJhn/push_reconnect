/**
 * SPDX-FileCopyrightText: 2026 Alex
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// Creates build/push_reconnect.tar.gz with the files that belong on a server
const { execFileSync } = require('node:child_process')
const { cpSync, mkdirSync, rmSync } = require('node:fs')
const { join } = require('node:path')

const APP = 'push_reconnect'
const FILES = ['appinfo', 'img', 'js', 'lib', 'LICENSE', 'README.md']
const root = join(__dirname, '..')
const build = join(root, 'build')

rmSync(build, { recursive: true, force: true })
mkdirSync(join(build, APP), { recursive: true })
FILES.forEach((file) => cpSync(join(root, file), join(build, APP, file), { recursive: true }))
execFileSync('tar', ['-czf', `${APP}.tar.gz`, APP], { cwd: build, stdio: 'inherit' })
