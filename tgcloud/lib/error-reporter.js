import { api } from 'sdk';
import { LOG_CONFIG } from './runtime-config.js';
import { CUSTOM_EMOJI_IDS } from './constants.js';
import { richMessage } from './formatter.js';
import { logTarget } from './log-target.js';
import { requesterFields } from './activity-format.js';

function clean(value, maxLength = 500) {
  return String(value ?? 'Tidak diketahui').replace(/[\r\n]+/gu, ' ').slice(0, maxLength);
}

export async function reportError({ message, type, query, error, durationMs }) {
  if (!LOG_CONFIG?.chatId) return false;
  const markdown = [
    '# 🚨 KBBI2bot Error',
    '',
    ...(message ? requesterFields(message) : []),
    `![📝](tg://emoji?id=${CUSTOM_EMOJI_IDS.query}) **Query:** \`${clean(query, 100)}\``,
    `![📊](tg://emoji?id=${CUSTOM_EMOJI_IDS.stats}) **Jenis:** ${clean(type)}`,
    `![⌚️](tg://emoji?id=${CUSTOM_EMOJI_IDS.clock}) **Durasi:** ${Math.max(0, Math.round(Number(durationMs) || 0))} ms`,
    `⚠️ **Error:** \`${clean(error?.name || error?.code || 'Error')} — ${clean(error?.message)}\``,
  ].join('<br>\n');

  try {
    await api.sendRichMessage({
      ...logTarget(LOG_CONFIG),
      rich_message: richMessage(markdown),
    });
    return true;
  } catch (reportingError) {
    console.error('error report failed', reportingError);
    return false;
  }
}
