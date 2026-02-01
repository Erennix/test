import { createClient } from "redis";
import config from "./config";

const redisClient = createClient({
  socket: {
    host: config.redisIp,
    port: config.redisPort,
    connectTimeout: 20000,
    keepAlive: 5000,
    reconnectStrategy: (retries) => {
      console.log(`Redis reconnect attempt ${retries}`);
      return Math.min(retries * 500, 5000);
    }
  },
  username: config.redisUser,
  password: config.redisPassword,
});

redisClient.on("connect", () => {
  console.log("Redis connection established successfully.");
});

redisClient.on("error", (err: any) => {
  console.error("Redis connection error:", err);
});

(async () => {
  try {
    await redisClient.connect();
    const pong = await redisClient.ping();
    if (pong === "PONG") {
      console.log("Redis is stable and working.");
    } else {
      console.error("Unexpected Redis response:", pong);
    }
  } catch (err) {
    console.error("Failed to connect to Redis:", err);
  }
})();

export default redisClient;