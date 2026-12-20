import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Resolves the API base URL across web, LAN Expo Go, and production builds.
 * - Production: set EXPO_PUBLIC_API_URL in your build env (e.g. https://api.insureinvest.in).
 * - Web dev: relative origin works directly.
 * - Native dev: derive the Metro host (IP or tunnel domain) from Expo constants.
 */
export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (Platform.OS === 'web') {
    return '';
  }

  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { expoGoConfig?: { debuggerHost?: string } }).expoGoConfig
      ?.debuggerHost;

  if (hostUri) {
    const protocol =
      hostUri.includes('.on.expo.app') || hostUri.includes('.exp.direct') || hostUri.includes('ngrok')
        ? 'https'
        : 'http';
    return `${protocol}://${hostUri}`;
  }

  return 'http://localhost:8081';
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${base}${normalizedPath}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options?.headers ?? {}),
    },
  });

  let payload: unknown = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  } else {
    const text = await response.text();
    payload = text ? { error: text } : null;
  }

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object' && 'error' in payload && typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : `Request failed (${response.status})`;
    const err = new Error(message) as Error & {
      status?: number;
      fieldErrors?: Record<string, string[]>;
    };
    err.status = response.status;
    if (
      payload &&
      typeof payload === 'object' &&
      'fieldErrors' in payload &&
      (payload as { fieldErrors?: unknown }).fieldErrors
    ) {
      err.fieldErrors = (payload as { fieldErrors: Record<string, string[]> }).fieldErrors;
    }
    throw err;
  }

  return payload as T;
}
