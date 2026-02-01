// This file is required by the system prompt/template but we are using Redis.
// So we just export dummy values to satisfy imports if any exist, 
// though we shouldn't be importing this in our implementation.

import redisClient from "./redis";

// Export Redis client for use in the application
export const db = redisClient;
export default redisClient;
