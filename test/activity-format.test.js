import test from 'node:test';
import assert from 'node:assert/strict';
import { formatActivityLog } from '../tgcloud/lib/activity-format.js';

test('activity log includes identity, mode, chat type, and query', () => {
  const output = formatActivityLog({
    from: { id: 123, first_name: 'Budi', last_name: 'Santoso', username: 'budi' },
    chat: { type: 'private' },
  }, 'rumah sakit', 'ok');

  assert.match(output, /\[Budi Santoso\]\(tg:\/\/user\?id=123\)[\s\S]*\[@budi\]\(tg:\/\/user\?id=123\)/u);
  assert.match(output, /!\[🔤\]\(tg:\/\/emoji\?id=5841276284155467413\) `123`/u);
  assert.match(output, /\*\*Mode:\*\* Private/u);
  assert.match(output, /\*\*Chat:\*\* private/u);
  assert.match(output, /\*\*Query:\*\* `rumah sakit`/u);
  assert.match(output, /\*\*Hasil:\*\* !\[✅\]\(tg:\/\/emoji\?id=4956454790012863177\) Ditemukan/u);
  assert.match(output, /<br>/u);
});

test('activity log identifies guest requests and removes line breaks', () => {
  const output = formatActivityLog({
    guest_query_id: 'guest-1',
    guest_bot_caller_user: { id: 456, first_name: 'Sari' },
  }, 'baris\nbaru', 'not_found');

  assert.match(output, /\*\*Mode:\*\* Guest/u);
  assert.match(output, /\*\*Chat:\*\* guest/u);
  assert.match(output, /\*\*Query:\*\* `baris baru`/u);
  assert.match(output, /Tidak ditemukan/u);
  assert.doesNotMatch(output, /tanpa username/u);
});
