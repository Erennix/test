import rateLimit from "express-rate-limit";

// Confession creation (high abuse risk)
export const confessionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3,              // 3 confessions per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many confessions. Please slow down.",
  },
});

// Replies (slightly higher)
export const replyLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5, // 5 replies per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many replies. Please slow down.",
  },
});

// Auth brute-force protection
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 5,                  // 5 attempts
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many login attempts. Try again later.",
  },
});
