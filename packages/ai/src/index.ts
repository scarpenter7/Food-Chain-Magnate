// @fcm/ai: computer players for Food Chain Magnate.
export { createBot, runBots } from './bot.js';
export type { Bot, BotOptions } from './bot.js';
export { PERSONALITIES, DIFFICULTIES } from './personalities.js';
export type { Personality, PersonalityId, Difficulty, DifficultySettings } from './personalities.js';
export { PLANS, scorePlans, choosePlan } from './strategy.js';
export type { PlanId, PlanChoice } from './strategy.js';
