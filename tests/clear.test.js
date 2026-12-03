/*
 * Footnote Matcher
 * Copyright (C) 2026 Marcus Miller
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Licensed under the GNU Affero General Public License v3.0 or later.
 * See the LICENSE file or <https://www.gnu.org/licenses/>.
 */

/**
 * Tests for "Clear saved data": it asks first, deletes everything the add-on
 * stored in the document only when the user says yes, and says so when
 * there is nothing to clear.
 */

'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCode, plain } = require('./helpers/load-code');

const STORED = {
  footnoteStyle: '{"FONT_SIZE":9}',
  footnoteSavedStyle: '{"FONT_FAMILY":"Georgia"}',
  footnoteSettings: '{"highlight":false}',
};

test('Clear saved data deletes the last match, saved style and settings after Yes', () => {
  const { ctx, properties, alerts } = loadCode({ properties: STORED });
  ctx.clearSavedData();
  assert.deepEqual(properties, {});
  assert.deepEqual(
    alerts.map((alert) => [alert.title, alert.buttons]),
    [
      ['Clear saved data?', 'YES_NO'],
      ['Saved data cleared', 'OK'],
    ]
  );
});

test('Clear saved data keeps everything after No', () => {
  const { ctx, properties, alerts } = loadCode({ properties: STORED, alertAnswer: 'NO' });
  ctx.clearSavedData();
  assert.deepEqual(properties, STORED);
  assert.deepEqual(alerts.map((alert) => alert.title), ['Clear saved data?']);
});

test('Clear saved data with nothing stored says so without asking', () => {
  const { ctx, alerts } = loadCode();
  ctx.clearSavedData();
  assert.deepEqual(alerts.map((alert) => alert.title), ['Nothing to clear']);
});

test('After clearing, settings are back to their defaults and Reapply has nothing to use', () => {
  const { ctx, alerts } = loadCode({ properties: STORED });
  ctx.clearSavedData();
  const defaults = plain(loadCode().ctx.loadSettings_());
  assert.deepEqual(plain(ctx.loadSettings_()), defaults);
  ctx.reapplyFootnoteStyle();
  assert.equal(alerts.at(-1).title, 'No footnote style saved yet');
});
