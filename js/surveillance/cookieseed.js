
function sumCharCodes(str) {
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    sum += str.charCodeAt(i);
  }
  return sum;
}

function isCookieObjectLike(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  return (
    typeof val.domain === 'string' ||
    typeof val.name === 'string' ||
    typeof val.value === 'string' ||
    typeof val.host === 'string'
  );
}

/**
 *
 * @param {string} rawInput
 * @returns {{
 *   analysis: {
 *     cookieCount: number,
 *     uniqueDomains: string[],
 *     domainUniSum: number,
 *     secureCount: number,
 *     secureUniSum: number,
 *     stringUniSum: number,
 *     formatDetected: 'json' | 'header' | 'empty'
 *   },
 *   error: string | null
 * }}
 */
export function parseCookies(rawInput) {
  const trimmed = String(rawInput ?? '').trim();
  if (!trimmed) {
    return {
      analysis: {
        cookieCount: 0,
        uniqueDomains: [],
        domainUniSum: 0,
        secureCount: 0,
        secureUniSum: 0,
        stringUniSum: 0,
        formatDetected: 'empty',
      },
      error: null,
    };
  }

  const stringUniSum = sumCharCodes(trimmed);

  // 1. JSON cookie exports
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      let items = [];

      if (Array.isArray(parsed)) {
        items = parsed.filter(isCookieObjectLike);
      } else if (parsed && typeof parsed === 'object') {
        if (Array.isArray(parsed.cookies)) {
          items = parsed.cookies.filter(isCookieObjectLike);
        } else if (isCookieObjectLike(parsed)) {
          items = [parsed];
        }
      }

      if (items.length === 0 && Array.isArray(parsed) && parsed.length === 0) {
        return {
          analysis: {
            cookieCount: 0,
            uniqueDomains: [],
            domainUniSum: 0,
            secureCount: 0,
            secureUniSum: 0,
            stringUniSum,
            formatDetected: 'json',
          },
          error: null,
        };
      }

      if (items.length > 0) {
        const seenDomains = new Set();
        const uniqueDomains = [];
        let secureCount = 0;
        let secureUniSum = 0;

        for (const item of items) {
          const rawDomain =
            typeof item.domain === 'string'
              ? item.domain.trim()
              : typeof item.host === 'string'
                ? item.host.trim()
                : '';

          if (rawDomain && !seenDomains.has(rawDomain)) {
            seenDomains.add(rawDomain);
            uniqueDomains.push(rawDomain);
          }

          const name = typeof item.name === 'string' ? item.name : '';
          const value = typeof item.value === 'string' ? item.value : '';
          const isSecure =
            item.secure === true ||
            item.secure === 'true' ||
            name.startsWith('__Secure-') ||
            name.startsWith('__Host-');

          if (isSecure) {
            secureCount++;
            secureUniSum +=
              sumCharCodes(rawDomain) + sumCharCodes(name) + sumCharCodes(value);
          }
        }

        const domainUniSum = sumCharCodes(uniqueDomains.join(' '));

        return {
          analysis: {
            cookieCount: items.length,
            uniqueDomains,
            domainUniSum,
            secureCount,
            secureUniSum,
            stringUniSum,
            formatDetected: 'json',
          },
          error: null,
        };
      }

      return {
        analysis: {
          cookieCount: 0,
          uniqueDomains: [],
          domainUniSum: 0,
          secureCount: 0,
          secureUniSum: 0,
          stringUniSum,
          formatDetected: 'json',
        },
        error: 'JSON parsed, but no cookie objects with domain/name fields were found.',
      };
    } catch {
      return {
        analysis: {
          cookieCount: 0,
          uniqueDomains: [],
          domainUniSum: 0,
          secureCount: 0,
          secureUniSum: 0,
          stringUniSum,
          formatDetected: 'json',
        },
        error: 'Malformed JSON input. Fix syntax or paste a raw Cookie header string.',
      };
    }
  }


  const lines = trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  const seenDomains = new Set();
  const uniqueDomains = [];
  let cookieCount = 0;
  let secureCount = 0;
  let secureUniSum = 0;

  for (const line of lines) {
    if (line.includes('\t')) {
      const cols = line.split('\t');
      if (cols.length >= 6) {
        cookieCount++;
        const dom = cols[0].trim();
        if (dom && !seenDomains.has(dom)) {
          seenDomains.add(dom);
          uniqueDomains.push(dom);
        }
        if (cols[3]?.trim().toUpperCase() === 'TRUE') {
          secureCount++;
          secureUniSum +=
            sumCharCodes(dom) +
            sumCharCodes(cols[5] ?? '') +
            sumCharCodes(cols[6] ?? '');
        }
        continue;
      }
    }

    const cleaned = line.replace(/^(set-)?cookie\s*:\s*/i, '');
    const segments = cleaned
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);

    const isSetCookieLine =
      /^set-cookie\s*:/i.test(line) ||
      segments.some((seg) =>
        /^(domain|path|expires|max-age|samesite|secure|httponly)(=|$)/i.test(seg)
      );

    if (isSetCookieLine) {
      let lineDomain = '';
      let lineSecure = false;
      let pairText = '';

      for (const seg of segments) {
        const eqIdx = seg.indexOf('=');
        const key = eqIdx === -1 ? seg : seg.slice(0, eqIdx).trim();
        const val = eqIdx === -1 ? '' : seg.slice(eqIdx + 1).trim();
        const lowerKey = key.toLowerCase();

        if (lowerKey === 'domain' && val) {
          lineDomain = val;
        } else if (lowerKey === 'secure') {
          lineSecure = true;
        } else if (
          lowerKey !== 'path' &&
          lowerKey !== 'expires' &&
          lowerKey !== 'max-age' &&
          lowerKey !== 'samesite' &&
          lowerKey !== 'httponly' &&
          lowerKey !== 'partitioned' &&
          lowerKey !== 'priority'
        ) {
          if (!pairText) {
            pairText = seg;
            if (key.startsWith('__Secure-') || key.startsWith('__Host-')) {
              lineSecure = true;
            }
          }
        }
      }

      if (pairText) {
        cookieCount++;
        const domainToken = lineDomain || pairText.split('=')[0].trim();
        if (domainToken && !seenDomains.has(domainToken)) {
          seenDomains.add(domainToken);
          uniqueDomains.push(domainToken);
        }
        if (lineSecure) {
          secureCount++;
          secureUniSum += sumCharCodes(lineDomain) + sumCharCodes(pairText);
        }
      }
    } else {
      for (const seg of segments) {
        const eqIdx = seg.indexOf('=');
        if (eqIdx === -1) continue;
        const key = seg.slice(0, eqIdx).trim();
        const val = seg.slice(eqIdx + 1).trim();
        if (!key) continue;
        cookieCount++;

        const domainMatch = val.match(
          /(?:^|[|,&\s])([a-z0-9-]+(?:\.[a-z0-9-]+){1,4})/i
        );
        const token = domainMatch ? domainMatch[1] : key;
        if (token && !seenDomains.has(token)) {
          seenDomains.add(token);
          uniqueDomains.push(token);
        }

        if (
          key.startsWith('__Secure-') ||
          key.startsWith('__Host-') ||
          /secure/i.test(key)
        ) {
          secureCount++;
          secureUniSum += sumCharCodes(seg);
        }
      }
    }
  }

  const domainUniSum = sumCharCodes(uniqueDomains.join(' '));

  return {
    analysis: {
      cookieCount,
      uniqueDomains,
      domainUniSum,
      secureCount,
      secureUniSum,
      stringUniSum,
      formatDetected: 'header',
    },
    error: null,
  };
}

/**

 *
 * @param {number} uniSum
 * @param {number} [cycle=100]
 * @returns {number}
 */
export function seedFromUniSum(uniSum, cycle = 100) {
  const safeCycle = Math.max(1, Math.round(cycle));
  const safeVal = Math.max(0, Math.floor(uniSum));
  const cycled = safeVal % safeCycle;
  const quotient = Math.floor(safeVal / safeCycle);
  return (
    (Math.imul(cycled + 1, 2654435761) ^
      Math.imul(quotient + 1, 2246822519) ^
      safeCycle) >>>
    0
  );
}

/**
 *
 * @param {number} seed
 * @returns {() => number}
 */
export function createSeededRng(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x6d2b79f5;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Parses raw cookie input and returns the full cookie analysis alongside a
 * single deterministic 32-bit seed (from `stringUniSum`) and seeded RNG.
 *
 * @param {string} rawInput
 * @returns {{
 *   analysis: ReturnType<typeof parseCookies>['analysis'],
 *   seed: number,
 *   rng: () => number,
 *   error: string | null
 * }}
 */
export function analyzeCookies(rawInput) {
  const { analysis, error } = parseCookies(rawInput);
  const seed = seedFromUniSum(analysis.stringUniSum);
  const rng = createSeededRng(seed);

  return {
    analysis,
    seed,
    rng,
    error,
  };
}
