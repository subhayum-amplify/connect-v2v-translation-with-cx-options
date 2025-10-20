// Copyright 2025 Amazon.com, Inc. or its affiliates. All Rights Reserved.
// SPDX-License-Identifier: MIT-0
import { BedrockRuntimeClient, InvokeModelCommand } from "@aws-sdk/client-bedrock-runtime";
import { hasValidAwsCredentials, getValidAwsCredentials } from "../utils/authUtility";
import { LOGGER_PREFIX } from "../constants";
import { BEDROCK_CONFIG } from "../config";
import { isStringUndefinedNullEmpty } from "../utils/commonUtility";
import { getLanguageDisplayName, getSupportedLanguagesForTranslation, normalizeLanguageCodeForBedrock } from "../utils/languageUtils.js";

let _bedrockClient;

async function getBedrockClient() {
  try {
    if (_bedrockClient != null && hasValidAwsCredentials()) {
      return _bedrockClient;
    }

    const credentials = await getValidAwsCredentials();
    _bedrockClient = new BedrockRuntimeClient({
      region: BEDROCK_CONFIG.bedrockRegion,
      credentials: {
        accessKeyId: credentials.accessKeyId,
        secretAccessKey: credentials.secretAccessKey,
        sessionToken: credentials.sessionToken,
      },
    });

    return _bedrockClient;
  } catch (error) {
    console.error(`${LOGGER_PREFIX} - getBedrockClient - Error initializing Bedrock client:`, error);
    throw error;
  }
}

export async function translateText(fromLanguage, toLanguage, inputText) {
  if (isStringUndefinedNullEmpty(fromLanguage)) throw new Error("fromLanguage is required");
  if (isStringUndefinedNullEmpty(toLanguage)) throw new Error("toLanguage is required");
  if (isStringUndefinedNullEmpty(inputText)) throw new Error("inputText is required");

  // Normalize language codes for Bedrock (handles Chinese language mappings)
  const normalizedFromLanguage = normalizeLanguageCodeForBedrock(fromLanguage);
  const normalizedToLanguage = normalizeLanguageCodeForBedrock(toLanguage);

  const fromLangName = getLanguageDisplayName(normalizedFromLanguage);
  const toLangName = getLanguageDisplayName(normalizedToLanguage);

  const prompt = `You are a professional real-time translator for customer service calls. Your role is to provide accurate, natural translations that maintain the speaker's intent and tone.

TRANSLATION RULES:
- Translate from ${fromLangName} to ${toLangName}
- Preserve the original tone (formal, casual, urgent, friendly)
- Maintain technical terms and proper nouns when appropriate
- Keep the same level of politeness and respect
- For incomplete sentences, translate what's provided naturally
- Do not add explanations, greetings, or extra context
- Pay attention to regional variations (e.g., Brazilian vs European Portuguese, Mexican vs Spain Spanish)

CONTACT CENTER CONTEXT:
- This is a live conversation between a customer service agent and customer
- Maintain professional courtesy markers (please, thank you, sir/madam)
- Preserve urgency indicators (urgent, immediate, ASAP)
- Keep emotional tone (frustrated, happy, concerned)

TEXT TO TRANSLATE: "${inputText}"

Provide only the translation:`;

  const command = new InvokeModelCommand({
    modelId: 'anthropic.claude-3-haiku-20240307-v1:0',
    body: JSON.stringify({
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: 500,
      messages: [{ role: "user", content: prompt }]
    })
  });

  const client = await getBedrockClient();
  const response = await client.send(command);
  const responseBody = JSON.parse(new TextDecoder().decode(response.body));
  return responseBody.content[0].text.trim();
}

export async function listTranslateLanguages() {
  // Return languages supported by Bedrock, Polly, AND Transcribe
  return getSupportedLanguagesForTranslation();
}
