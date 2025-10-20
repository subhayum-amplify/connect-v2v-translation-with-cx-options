// Copyright 2025 Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0

/**
 * Unified language support utility
 * Contains languages that are supported by ALL three services: Bedrock, Polly, and Transcribe
 * Note: Chinese languages require special handling due to different codes between services
 */

export const SUPPORTED_LANGUAGES = [
  { LanguageCode: "ar-AE", LanguageName: "Arabic (UAE)" },
  { LanguageCode: "ca-ES", LanguageName: "Catalan (Spain)" },
  { LanguageCode: "cs-CZ", LanguageName: "Czech (Czech Republic)" },
  { LanguageCode: "da-DK", LanguageName: "Danish (Denmark)" },
  { LanguageCode: "de-CH", LanguageName: "German (Switzerland)" },
  { LanguageCode: "de-DE", LanguageName: "German (Germany)" },
  { LanguageCode: "en-AU", LanguageName: "English (Australia)" },
  { LanguageCode: "en-GB", LanguageName: "English (United Kingdom)" },
  { LanguageCode: "en-IE", LanguageName: "English (Ireland)" },
  { LanguageCode: "en-IN", LanguageName: "English (India)" },
  { LanguageCode: "en-NZ", LanguageName: "English (New Zealand)" },
  { LanguageCode: "en-US", LanguageName: "English (United States)" },
  { LanguageCode: "en-ZA", LanguageName: "English (South Africa)" },
  { LanguageCode: "es-ES", LanguageName: "Spanish (Spain)" },
  { LanguageCode: "es-US", LanguageName: "Spanish (United States)" },
  { LanguageCode: "fi-FI", LanguageName: "Finnish (Finland)" },
  { LanguageCode: "fr-CA", LanguageName: "French (Canada)" },
  { LanguageCode: "fr-FR", LanguageName: "French (France)" },
  { LanguageCode: "hi-IN", LanguageName: "Hindi (India)" },
  { LanguageCode: "it-IT", LanguageName: "Italian (Italy)" },
  { LanguageCode: "ja-JP", LanguageName: "Japanese (Japan)" },
  { LanguageCode: "ko-KR", LanguageName: "Korean (South Korea)" },
  { LanguageCode: "nl-NL", LanguageName: "Dutch (Netherlands)" },
  { LanguageCode: "pl-PL", LanguageName: "Polish (Poland)" },
  { LanguageCode: "pt-BR", LanguageName: "Portuguese (Brazil)" },
  { LanguageCode: "pt-PT", LanguageName: "Portuguese (Portugal)" },
  { LanguageCode: "ro-RO", LanguageName: "Romanian (Romania)" },
  { LanguageCode: "ru-RU", LanguageName: "Russian (Russia)" },
  { LanguageCode: "sv-SE", LanguageName: "Swedish (Sweden)" },
  { LanguageCode: "tr-TR", LanguageName: "Turkish (Turkey)" },
  // Chinese languages - using unified codes for UI, mapped to service-specific codes
  { LanguageCode: "zh-CN", LanguageName: "Chinese (Mandarin)" },
  { LanguageCode: "zh-HK", LanguageName: "Chinese (Cantonese)" }
];

// Language code mappings between services
export const LANGUAGE_CODE_MAPPINGS = {
  // Transcribe -> Polly mappings for Chinese
  "zh-CN": "cmn-CN",  // Mandarin Chinese
  "zh-HK": "yue-CN",  // Cantonese Chinese
  "zh-TW": "cmn-CN"   // Traditional Chinese -> Mandarin for Polly
};

// Reverse mapping: Polly -> Transcribe
export const REVERSE_LANGUAGE_CODE_MAPPINGS = {
  "cmn-CN": "zh-CN",
  "yue-CN": "zh-HK"
};

export const SUPPORTED_LANGUAGE_CODES = SUPPORTED_LANGUAGES.map(lang => lang.LanguageCode);

export function getLanguageDisplayName(languageCode) {
  const language = SUPPORTED_LANGUAGES.find(lang => lang.LanguageCode === languageCode);
  return language ? language.LanguageName : languageCode;
}

export function getSupportedLanguagesForTranslation() {
  return SUPPORTED_LANGUAGES;
}

export function getSupportedLanguageCodesForTranscription() {
  return SUPPORTED_LANGUAGE_CODES;
}

export function getSupportedLanguageCodesForPolly() {
  // Map transcribe codes to polly codes where needed
  return SUPPORTED_LANGUAGE_CODES.map(code => LANGUAGE_CODE_MAPPINGS[code] || code);
}

// Helper function to get the correct language code for Polly
export function getPollyLanguageCode(transcribeLanguageCode) {
  return LANGUAGE_CODE_MAPPINGS[transcribeLanguageCode] || transcribeLanguageCode;
}

// Helper function to get the correct language code for Transcribe
export function getTranscribeLanguageCode(pollyLanguageCode) {
  return REVERSE_LANGUAGE_CODE_MAPPINGS[pollyLanguageCode] || pollyLanguageCode;
}

// Helper function to normalize language codes for Bedrock translation
export function normalizeLanguageCodeForBedrock(languageCode) {
  // Bedrock can handle both formats, but we'll use the transcribe format as primary
  return REVERSE_LANGUAGE_CODE_MAPPINGS[languageCode] || languageCode;
}