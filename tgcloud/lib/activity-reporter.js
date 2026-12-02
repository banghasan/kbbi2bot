import { api } from 'sdk';
import { ACTIVITY_LOG_ENABLED, LOG_CONFIG } from './runtime-config.js';
import { richMessage } from './formatter.js';
import { logTarget } from './log-target.js';
import { formatActivityLog } from './activity-format.js';

export async function reportActivity({ message, query, status }) {
  if (!ACTIVITY_LOG_ENABLED || !LOG_CONFIG?.chatId) return false;
  try {
    await api.sendRichMessage({
      ...logTarget(LOG_CONFIG),
      rich_message: richMessage(formatActivityLog(message, query, status)),
    });
    return true;
  } catch (error) {
    console.error('activity log failed', error);
    return false;
  }
}
