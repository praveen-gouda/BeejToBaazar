import crypto from 'node:crypto';

function cleanEnv(val) {
  if (!val) return '';
  return val.trim().replace(/^["']|["']$/g, '');
}

function getRedisConfig() {
  const rawUrl = cleanEnv(process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL);
  const rawToken = cleanEnv(process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN);
  const url = rawUrl ? rawUrl.replace(/\/+$/, '') : '';
  const token = rawToken;
  return { url, token };
}

async function redisCommand(command, ...args) {
  const { url, token } = getRedisConfig();
  if (!url || !token) {
    throw new Error('Upstash Redis credentials are not configured.');
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify([command, ...args])
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Upstash Redis error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  if (data.error) {
    throw new Error(`Upstash command error: ${data.error}`);
  }
  return data.result;
}

async function redisPipeline(commands) {
  const { url, token } = getRedisConfig();
  if (!url || !token) {
    throw new Error('Upstash Redis credentials are not configured.');
  }

  const response = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(commands)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Upstash Redis pipeline error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  return data;
}

/**
 * Hash client IP and user agent to create a privacy-friendly rate-limit fingerprint
 */
function createClientFingerprint(ip, userAgent) {
  const raw = `${ip || '127.0.0.1'}:${userAgent || 'unknown'}`;
  return crypto.createHash('sha256').update(raw).digest('hex').substring(0, 20);
}

/**
 * Fetch real ratings summary and recent feedback
 */
export async function getRatingSummary() {
  const { url, token } = getRedisConfig();
  if (!url || !token) {
    return {
      configured: false,
      summary: {
        averageRating: 0,
        totalRatings: 0,
        distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
        percentages: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      },
      recentFeedback: []
    };
  }

  try {
    const [rawSummary, rawList] = await Promise.all([
      redisCommand('HGETALL', 'ratings:summary'),
      redisCommand('LRANGE', 'ratings:list', '0', '9')
    ]);

    // Parse HGETALL result (Upstash returns either an array [k1, v1, k2, v2] or an object { k1: v1 })
    const summaryMap = {};
    if (Array.isArray(rawSummary)) {
      for (let i = 0; i < rawSummary.length; i += 2) {
        summaryMap[rawSummary[i]] = rawSummary[i + 1];
      }
    } else if (rawSummary && typeof rawSummary === 'object') {
      Object.assign(summaryMap, rawSummary);
    }

    const totalRatings = parseInt(summaryMap.count || '0', 10);
    const totalStars = parseInt(summaryMap.total_stars || '0', 10);
    const star1 = parseInt(summaryMap.stars_1 || '0', 10);
    const star2 = parseInt(summaryMap.stars_2 || '0', 10);
    const star3 = parseInt(summaryMap.stars_3 || '0', 10);
    const star4 = parseInt(summaryMap.stars_4 || '0', 10);
    const star5 = parseInt(summaryMap.stars_5 || '0', 10);

    const averageRating = totalRatings > 0 ? Number((totalStars / totalRatings).toFixed(1)) : 0;

    const distribution = {
      1: star1,
      2: star2,
      3: star3,
      4: star4,
      5: star5
    };

    const percentages = {
      1: totalRatings > 0 ? Math.round((star1 / totalRatings) * 100) : 0,
      2: totalRatings > 0 ? Math.round((star2 / totalRatings) * 100) : 0,
      3: totalRatings > 0 ? Math.round((star3 / totalRatings) * 100) : 0,
      4: totalRatings > 0 ? Math.round((star4 / totalRatings) * 100) : 0,
      5: totalRatings > 0 ? Math.round((star5 / totalRatings) * 100) : 0
    };

    const recentFeedback = [];
    if (Array.isArray(rawList)) {
      for (const item of rawList) {
        try {
          const parsed = typeof item === 'string' ? JSON.parse(item) : item;
          if (parsed && parsed.stars) {
            recentFeedback.push({
              id: parsed.id,
              stars: parsed.stars,
              feedback: parsed.feedback || '',
              createdAt: parsed.createdAt
            });
          }
        } catch {
          // ignore malformed items
        }
      }
    }

    return {
      configured: true,
      summary: {
        averageRating,
        totalRatings,
        distribution,
        percentages
      },
      recentFeedback
    };
  } catch (err) {
    console.error('[RatingService] Failed to fetch rating summary:', err.message);
    throw err;
  }
}

/**
 * Submit a rating with validation and rate limiting
 */
export async function submitRating({ stars, feedback, clientIp, userAgent }) {
  const { url, token } = getRedisConfig();
  if (!url || !token) {
    throw new Error('Upstash Redis is not configured. Please configure UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.');
  }

  // 1. Validation
  const starNum = Number(stars);
  if (!Number.isInteger(starNum) || starNum < 1 || starNum > 5) {
    const err = new Error('Rating must be an integer between 1 and 5 stars.');
    err.statusCode = 400;
    throw err;
  }

  let cleanFeedback = '';
  if (typeof feedback === 'string') {
    cleanFeedback = feedback.trim().slice(0, 500);
  }

  // 2. Spam & rate-limiting checks
  const fingerprint = createClientFingerprint(clientIp, userAgent);
  const cooldownKey = `ratings:cooldown:${fingerprint}`;
  const ipHourlyKey = `ratings:hourly:${clientIp || 'unknown'}`;

  const [inCooldown, hourlyCount] = await Promise.all([
    redisCommand('GET', cooldownKey),
    redisCommand('GET', ipHourlyKey)
  ]);

  if (inCooldown) {
    const err = new Error('You have already submitted a rating recently. Please wait a moment before rating again.');
    err.statusCode = 429;
    throw err;
  }

  const hourlyNum = parseInt(hourlyCount || '0', 10);
  if (hourlyNum >= 10) {
    const err = new Error('Submission limit reached for your network this hour. Please try again later.');
    err.statusCode = 429;
    throw err;
  }

  // 3. Atomically persist rating and update summary
  const record = {
    id: `rate-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    stars: starNum,
    feedback: cleanFeedback,
    createdAt: new Date().toISOString()
  };

  await redisPipeline([
    ['HINCRBY', 'ratings:summary', 'count', 1],
    ['HINCRBY', 'ratings:summary', 'total_stars', starNum],
    ['HINCRBY', 'ratings:summary', `stars_${starNum}`, 1],
    ['LPUSH', 'ratings:list', JSON.stringify(record)],
    ['LTRIM', 'ratings:list', '0', '99'],
    ['SET', cooldownKey, '1', 'EX', '120'], // 2-minute personal cooldown
    ['INCR', ipHourlyKey],
    ['EXPIRE', ipHourlyKey, '3600'] // 1-hour IP counter window
  ]);

  // 4. Return updated summary
  const updated = await getRatingSummary();
  return {
    success: true,
    message: 'Thank you for rating BeejToBaazar!',
    rating: record,
    summary: updated.summary,
    recentFeedback: updated.recentFeedback
  };
}
