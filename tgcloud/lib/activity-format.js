import { CUSTOM_EMOJI_IDS } from './constants.js';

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

export function formatActivityLog(message, query) {
  const user = message?.from ?? message?.guest_bot_caller_user;
  const mode = message?.guest_query_id || message?.guest_bot_caller_user ? 'Guest' : 'Private';
  const username = user?.username ? `@${clean(user.username, 64)}` : 'tanpa username';
  const chatType = clean(message?.chat?.type || 'guest', 32);
  return [
    `# ![📚](tg://emoji?id=${CUSTOM_EMOJI_IDS.book}) Permintaan KBBI`,
    '',
    `**Pengguna:** ${clean(userName(user))} (${username})`,
    `**ID:** \`${clean(user?.id ?? fallbackIdentity(message), 32)}\``,
    `**Mode:** ${mode}`,
    `**Chat:** ${chatType}`,
    `**Query:** \`${clean(query)}\``,
  ].join('\n');
}
