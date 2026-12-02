import { CUSTOM_EMOJI_IDS } from './constants.js';
import { escapeMarkdown } from './text.js';

function fallbackIdentity(message) {
  return String(message?.from?.id ?? message?.guest_bot_caller_user?.id ?? message?.chat?.id ?? 'anonymous');
}

function clean(value, maxLength = 120) {
  return String(value ?? 'Tidak diketahui').replace(/[\r\n]+/gu, ' ').slice(0, maxLength);
}

function userName(user) {
  const name = [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim();
  return name || 'Tidak diketahui';
}

function statusLabel(status) {
  return {
    ok: `![✅](tg://emoji?id=${CUSTOM_EMOJI_IDS.found}) Ditemukan`,
    not_found: `![❌](tg://emoji?id=${CUSTOM_EMOJI_IDS.notFoundResult}) Tidak ditemukan`,
    rate_limited: '🚦 Rate limit',
    busy: '⏳ Sedang sibuk',
    source_error: '⚠️ Sumber tidak tersedia',
  }[status] ?? 'ℹ️ Selesai';
}

export function requesterFields(message) {
  const user = message?.from ?? message?.guest_bot_caller_user;
  const mode = message?.guest_query_id || message?.guest_bot_caller_user ? 'Guest' : 'Private';
  const userId = /^\d+$/u.test(String(user?.id ?? '')) ? String(user.id) : '';
  const profileLink = (label) => userId
    ? `[${escapeMarkdown(label)}](tg://user?id=${userId})`
    : escapeMarkdown(label);
  const displayName = profileLink(clean(userName(user)));
  const username = user?.username
    ? profileLink(`@${clean(user.username, 64)}`)
    : '';
  const chatType = clean(message?.chat?.type || 'guest', 32);
  const fields = [
    `![🙎](tg://emoji?id=${CUSTOM_EMOJI_IDS.user}) ${displayName}`,
  ];
  if (username) fields.push(`![👤](tg://emoji?id=${CUSTOM_EMOJI_IDS.username}) ${username}`);
  fields.push(
    `![🔤](tg://emoji?id=${CUSTOM_EMOJI_IDS.userId}) \`${clean(user?.id ?? fallbackIdentity(message), 32)}\``,
    `![➡️](tg://emoji?id=${CUSTOM_EMOJI_IDS.arrow}) **Mode:** ${mode}`,
    `![💬](tg://emoji?id=${CUSTOM_EMOJI_IDS.chat}) **Chat:** ${chatType}`,
  );
  return fields;
}

export function formatActivityLog(message, query, status = 'ok') {
  return [
    `# ![📚](tg://emoji?id=${CUSTOM_EMOJI_IDS.book}) Permintaan KBBI`,
    '',
    ...requesterFields(message),
    `![📝](tg://emoji?id=${CUSTOM_EMOJI_IDS.query}) **Query:** \`${clean(query)}\``,
    `![📊](tg://emoji?id=${CUSTOM_EMOJI_IDS.stats}) **Hasil:** ${statusLabel(status)}`,
  ].join('<br>\n');
}
