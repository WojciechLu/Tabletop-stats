import { HTTPError } from "ky";

export function formatApiFailure(
  message: string | undefined,
  errors: unknown,
  fallback: string,
): string {
  const details: string[] = [];

  if (Array.isArray(errors)) {
    for (const err of errors) {
      if (err && typeof err === "object" && "errorMessage" in err) {
        const text = (err as { errorMessage?: unknown }).errorMessage;
        if (typeof text === "string" && text) details.push(text);
      } else if (typeof err === "string" && err) {
        details.push(err);
      }
    }
  } else if (errors && typeof errors === "object") {
    for (const value of Object.values(errors as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        for (const item of value) {
          if (typeof item === "string" && item) details.push(item);
        }
      }
    }
  }

  const base = message?.trim() || fallback;
  if (details.length === 0) return base;

  return `${base} ${Array.from(new Set(details)).join(" ")}`;
}

export async function getErrorMessage(
  error: unknown,
  fallback: string,
): Promise<string> {
  if (error instanceof HTTPError) {
    const fallbackWithStatus = `${fallback} (HTTP ${error.response.status})`;
    try {
      const body = (await error.response.clone().json()) as {
        message?: string;
        title?: string;
        errors?: unknown;
      };
      return formatApiFailure(
        body.message ?? body.title,
        body.errors,
        fallbackWithStatus,
      );
    } catch {
      return fallbackWithStatus;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
