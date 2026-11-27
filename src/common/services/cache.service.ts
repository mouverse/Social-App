import { createClient } from "redis";
import { REDIS_URI } from "../../config/config.service";

class CacheService {
  private readonly client = createClient({ url: REDIS_URI });

  async connect() {
    this.client.on("error", (error) => console.error("Redis error:", error.message));
    await this.client.connect();
    console.log("Redis connected");
  }

  get(key: string) {
    return this.client.get(key);
  }
  async set(key: string, value: string, ttl: number) {
    await this.client.set(key, value, { EX: ttl });
  }
  async setIfAbsent(key: string, value: string, ttl: number) {
    return (await this.client.set(key, value, { EX: ttl, NX: true })) === "OK";
  }
  async exists(key: string) {
    return (await this.client.exists(key)) === 1;
  }
  async del(...keys: string[]) {
    return keys.length ? this.client.del(keys) : 0;
  }
  async increment(key: string, ttl: number) {
    const count = await this.client.incr(key);
    if (count === 1) await this.client.expire(key, ttl);
    return count;
  }
}

export const cacheService = new CacheService();
