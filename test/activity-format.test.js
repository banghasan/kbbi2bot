import test from 'node:test';
import assert from 'node:assert/strict';
import { formatActivityLog } from '../tgcloud/lib/activity-format.js';

test('activity log includes identity, mode, chat type, and query', () => {
  const output = formatActivityLog({
    from: { id: 123, first_name: 'Budi', last_name: 'Santoso', username: 'budi' },
    chat: { type: 'private' },
  }, 'rumah sakit', 'ok');

  assert.match(output, /\[Budi Santoso\]\(tg:\/\/user\?id=123\)[\s\S]*\[@budi\]\(https:\/\/t\.me\/budi\)/u);
  assert.match(output, /!\[🔤\]\(tg:\/\/emoji\?id=5841276284155467413\) `123`/u);
  assert.match(output, /\*\*Mode:\*\* Private/u);
  assert.match(output, /\*\*Chat:\*\* private/u);
  assert.match(output, /> !\[✅\]\(tg:\/\/emoji\?id=4956454790012863177\) rumah sakit\n\n/u);
  assert.match(output, /> !\[✅\]\(tg:\/\/emoji\?id=4956454790012863177\) rumah sakit/u);
  assert.match(output, /\n\n/u);
});

test('activity log identifies guest requests and removes line breaks', () => {
  const output = formatActivityLog({
    guest_query_id: 'guest-1',
    guest_bot_caller_user: { id: 456, first_name: 'Sari' },
  }, 'baris\nbaru', 'not_found');

  assert.match(output, /\*\*Mode:\*\* Guest/u);
  assert.match(output, /\*\*Chat:\*\* guest/u);
  assert.match(output, /> !\[❌\]\(tg:\/\/emoji\?id=5438630285635757876\) baris baru\n\n/u);
  assert.match(output, /> !\[❌\]\(tg:\/\/emoji\?id=5438630285635757876\) baris baru/u);
  assert.doesNotMatch(output, /tanpa username/u);
});

test('activity log removes bidirectional text controls from user names', () => {
  const output = formatActivityLog({
    from: { id: 789, first_name: '\u202EbangHasan\u200F', username: 'hasan' },
    chat: { type: 'private' },
  }, 'kambing', 'ok');

  assert.match(output, /bangHasan/u);
  assert.doesNotMatch(output, /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u);
});
