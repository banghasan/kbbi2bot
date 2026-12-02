import { CUSTOM_EMOJI_IDS } from './constants.js';
import { escapeMarkdown } from './text.js';

function fallbackIdentity(message) {
  return String(message?.from?.id ?? message?.guest_bot_caller_user?.id ?? message?.chat?.id ?? 'anonymous');
}

function clean(value, maxLength = 120) {
  return String(value ?? 'Tidak diketahui')
    .replace(/[\r\n]+/gu, ' ')
    .replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, '')
    .slice(0, maxLength);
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
    ? `[${escapeMarkdown(`@${clean(user.username, 64)}`)}](https://t.me/${encodeURIComponent(clean(user.username, 64))})`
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
  const fields = requesterFields(message).join('<br>\n');
  return [
    `# ![📚](tg://emoji?id=${CUSTOM_EMOJI_IDS.book}) Permintaan KBBI`,
    '',
    `> ${escapeMarkdown(clean(query))}`,
    '',
    `${fields}<br>\n${statusLabel(status)}`,
  ].join('\n');
}
