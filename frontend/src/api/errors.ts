import axios from 'axios';

interface ApiErrorPayload {
  error?: string;
  message?: string;
  fields?: Record<string, string>;
}

/**
 * Extracts a readable message from Axios / Spring Boot GlobalExceptionHandler responses.
 */
export function getApiErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (!axios.isAxiosError<ApiErrorPayload>(err)) {
    return err instanceof Error ? err.message : fallback;
  }

  const data = err.response?.data;
  if (data?.fields) {
    const firstFieldMessage = Object.entries(data.fields)
      .map(([field, msg]) => `${field}: ${msg}`)
      .join(', ');
    if (firstFieldMessage) return firstFieldMessage;
  }

  return data?.error || data?.message || err.message || fallback;
}
