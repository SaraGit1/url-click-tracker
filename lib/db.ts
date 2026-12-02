import { Redis } from '@upstash/redis';

export const redis = Redis.fromEnv();

export type ClickEvent = {
  id: string;
  timestamp: string; // ISO
  userAgent?: string;
  ip?: string;
  referer?: string;
};

const ALL_KEY = 'clicks:all';
const idKey = (id: string) => `clicks:id:${id}`;

export async function logClick(event: ClickEvent): Promise<void> {
  // Append to a global list and a per-id list. lpush is atomic; we fan out in parallel.
  await Promise.all([
    redis.lpush(ALL_KEY, event),
    redis.lpush(idKey(event.id), event),
  ]);
}

export async function getAllClicks(): Promise<ClickEvent[]> {
  const raw = await redis.lrange<ClickEvent>(ALL_KEY, 0, -1);
  return raw ?? [];
}

export async function getClicksById(id: string): Promise<ClickEvent[]> {
  const raw = await redis.lrange<ClickEvent>(idKey(id), 0, -1);
  return raw ?? [];
}
