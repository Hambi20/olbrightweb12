/**
 * Normalizes Ethiopian phone numbers to national 10-digit format (09... or 07...)
 * and handles +251, 251, 0, or international formats.
 */
export function normalizeEthiopianPhone(phone?: string | null): string {
  if (!phone) return '';
  const digits = String(phone).replace(/\D+/g, '');
  if (!digits) return '';
  // If starts with 251 (e.g. 251911223344 or 251711223344)
  if (digits.startsWith('251') && digits.length >= 12) {
    return '0' + digits.slice(3);
  }
  // If 9 digits starting with 9 or 7 (e.g. 911223344)
  if (digits.length === 9 && (digits.startsWith('9') || digits.startsWith('7'))) {
    return '0' + digits;
  }
  // If already 10 digits starting with 09 or 07
  if (digits.length === 10 && digits.startsWith('0')) {
    return digits;
  }
  return digits;
}

/**
 * Robust equality check for Ethiopian and International phone numbers.
 * Matches across +251, 09, 07, formatted with spaces, dashes, or parenthesized digits.
 */
export function matchEthiopianPhones(phoneA?: string | null, phoneB?: string | null): boolean {
  if (!phoneA || !phoneB) return false;
  const cleanA = String(phoneA).replace(/\D+/g, '');
  const cleanB = String(phoneB).replace(/\D+/g, '');
  if (!cleanA || !cleanB) return false;
  if (cleanA === cleanB) return true;
  
  // Compare last 9 digits (handles 251911223344 vs 0911223344 vs 911223344)
  if (cleanA.length >= 9 && cleanB.length >= 9) {
    return cleanA.slice(-9) === cleanB.slice(-9);
  }
  
  const normA = normalizeEthiopianPhone(phoneA);
  const normB = normalizeEthiopianPhone(phoneB);
  if (normA && normB && normA === normB) return true;
  
  return cleanA.includes(cleanB) || cleanB.includes(cleanA);
}

/**
 * Safely extracts a string from localized objects ({ en, am, om }) or primitive values.
 * Prevents "Objects are not valid as a React child" errors.
 */
export function renderText(val: any, fallback: string = '', lang?: string): string {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (typeof val === 'object') {
    if (lang && typeof val[lang] === 'string' && val[lang].trim() !== '') return val[lang];
    if (typeof val.en === 'string' && val.en.trim() !== '') return val.en;
    if (typeof val.om === 'string' && val.om.trim() !== '') return val.om;
    if (typeof val.am === 'string' && val.am.trim() !== '') return val.am;
    const firstStrVal = Object.values(val).find(v => typeof v === 'string' && (v as string).trim() !== '');
    if (firstStrVal) return String(firstStrVal);
    return fallback;
  }
  return fallback;
}

export async function safeFetchJson<T = any>(url: string, options?: RequestInit): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
  const headers = new Headers(options?.headers || {});
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!headers.has('Cache-Control')) {
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  }

  const mergedOptions: RequestInit = {
    ...options,
    headers,
    credentials: 'include',
    cache: 'no-store'
  };

  let retries = 2;
  let lastError: any = null;

  while (retries >= 0) {
    try {
      const res = await fetch(url, mergedOptions);
      const contentType = res.headers.get('content-type') || '';
      
      if (!res.ok) {
        if (contentType.includes('application/json')) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || errData.message || `Unable to process request (Status: ${res.status})`);
        } else {
          if (res.status === 401 || res.status === 403) {
            throw new Error('Your session has expired. Please refresh the page and log in again.');
          }
          throw new Error('A server error occurred. Please try again later.');
        }
      }

      if (!contentType.includes('application/json')) {
        throw new Error(`Connection issue: Received unexpected data format. Please check your connection.`);
      }

      return await res.json();
    } catch (err: any) {
      lastError = err;
      if (retries === 0 || (options && options.method && options.method !== 'GET')) {
        throw lastError;
      }
      retries--;
      await new Promise(resolve => setTimeout(resolve, 600));
    }
  }

  throw lastError || new Error('Failed to fetch');
}
