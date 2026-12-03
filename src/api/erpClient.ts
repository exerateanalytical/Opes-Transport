export interface ProblemDetails {
  type?: string;
  title: string;
  status: number;
  code?: string;
  correlationId?: string;
  detail: string;
  fieldErrors?: string[];
}

export type BackendConnectionStatus = 'CHECKING' | 'JAVA_CONNECTED' | 'UNAVAILABLE_IN_PREVIEW';

export async function probeJavaBackend(): Promise<BackendConnectionStatus> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 900);
  try {
    const res = await fetch('/api/v1/workspace/context', {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);
    // 401/200/403 from Spring Boot proves Java backend is reachable
    if (res.status === 200 || res.status === 401 || res.status === 403) {
      return 'JAVA_CONNECTED';
    }
    return 'UNAVAILABLE_IN_PREVIEW';
  } catch {
    clearTimeout(timer);
    return 'UNAVAILABLE_IN_PREVIEW';
  }
}

export function createIdempotencyKey(prefix = 'CMD'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export function exportSafeCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const sanitize = (v: string | number) => {
    const s = String(v ?? '');
    // Prevent CSV formula injection per UX-SEC-002 Section 7
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const csv = [headers.map(sanitize).join(','), ...rows.map((r) => r.map(sanitize).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
