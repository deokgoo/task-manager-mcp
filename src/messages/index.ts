/**
 * 다국어 메시지 시스템
 * Multi-language message system
 * 환경 변수를 통한 언어 선택 지원
 * Language selection support via environment variables
 */

// Import all language message sets
import * as koreanMessages from "./korean.js";
import * as englishMessages from "./english.js";

// Type definitions for message structure
export interface MessageSets {
  TOOL_DESCRIPTIONS: typeof koreanMessages.TOOL_DESCRIPTIONS;
  DELETE_MESSAGES: typeof koreanMessages.DELETE_MESSAGES;
  CLEAR_ALL_MESSAGES: typeof koreanMessages.CLEAR_ALL_MESSAGES;
  LIST_MESSAGES: typeof koreanMessages.LIST_MESSAGES;
  DETAIL_MESSAGES: typeof koreanMessages.DETAIL_MESSAGES;
  UPDATE_MESSAGES: typeof koreanMessages.UPDATE_MESSAGES;
  EXECUTE_MESSAGES: typeof koreanMessages.EXECUTE_MESSAGES;
  QUERY_MESSAGES: typeof koreanMessages.QUERY_MESSAGES;
  THOUGHT_MESSAGES: typeof koreanMessages.THOUGHT_MESSAGES;
  COMPLEXITY_MESSAGES: typeof koreanMessages.COMPLEXITY_MESSAGES;
  GENERAL_MESSAGES: typeof koreanMessages.GENERAL_MESSAGES;
}

// Available language codes
export type SupportedLanguage = 'ko' | 'en';

// Language message mappings
const MESSAGE_SETS: Record<SupportedLanguage, MessageSets> = {
  ko: koreanMessages,
  en: englishMessages
};

/**
 * Get current language from environment variable
 * Defaults to Korean ('ko') if not specified or invalid
 */
function getCurrentLanguage(): SupportedLanguage {
  const envLang = process.env.MCP_LANGUAGE || process.env.LANGUAGE || 'ko';

  // Extract language code (handle cases like 'ko-KR', 'en-US')
  const langCode = envLang.toLowerCase().split('-')[0] as SupportedLanguage;

  // Return if supported, otherwise fallback to Korean
  return MESSAGE_SETS[langCode] ? langCode : 'ko';
}

/**
 * Get messages for current language
 * Returns Korean messages as fallback if language not found
 */
export function getMessages(): MessageSets {
  const currentLang = getCurrentLanguage();
  return MESSAGE_SETS[currentLang];
}

/**
 * Get messages for specific language
 * Returns Korean messages as fallback if language not supported
 */
export function getMessagesForLanguage(language: SupportedLanguage): MessageSets {
  return MESSAGE_SETS[language] || MESSAGE_SETS.ko;
}

// Export default messages (current language)
export const messages = getMessages();

// Export individual message sets for convenience
export const {
  TOOL_DESCRIPTIONS,
  DELETE_MESSAGES,
  CLEAR_ALL_MESSAGES,
  LIST_MESSAGES,
  DETAIL_MESSAGES,
  UPDATE_MESSAGES,
  EXECUTE_MESSAGES,
  QUERY_MESSAGES,
  THOUGHT_MESSAGES,
  COMPLEXITY_MESSAGES,
  GENERAL_MESSAGES
} = messages;