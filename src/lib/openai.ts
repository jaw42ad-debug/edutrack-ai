import OpenAI from 'openai';
import { prisma } from './prisma';
import { decrypt } from './crypto';

export async function getOpenAIClient(): Promise<OpenAI | null> {
  // 1. Check database for admin-configured key
  const setting = await prisma.systemSetting.findUnique({
    where: { key: 'OPENAI_API_KEY' },
  });

  let apiKey = '';

  if (setting?.value) {
    apiKey = setting.isSecret ? decrypt(setting.value) : setting.value;
  }

  // 2. Fall back to environment variable
  if (!apiKey) {
    apiKey = process.env.OPENAI_API_KEY || '';
  }

  if (!apiKey) {
    return null;
  }

  return new OpenAI({ apiKey });
}

// Get model name from settings (default: gpt-4o)
export async function getOpenAIModel(): Promise<string> {
  const setting = await prisma.systemSetting.findUnique({
    where: { key: 'OPENAI_MODEL' },
  });
  return setting?.value || 'gpt-4o';
}

export async function getVisionModel(): Promise<string> {
  const setting = await prisma.systemSetting.findUnique({
    where: { key: 'OPENAI_VISION_MODEL' },
  });
  return setting?.value || 'gpt-4o';
}
