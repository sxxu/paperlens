interface Options {
  retries?: number;
  minTimeout?: number;
  maxTimeout?: number;
  factor?: number;
  onFailedAttempt?: (error: FailedAttemptError) => void;
}

export class FailedAttemptError extends Error {
  attemptNumber: number;
  retriesLeft: number;

  constructor(message: string, attemptNumber: number, retriesLeft: number) {
    super(message);
    this.attemptNumber = attemptNumber;
    this.retriesLeft = retriesLeft;
    this.name = "FailedAttemptError";
  }
}

export class AbortError extends Error {
  readonly originalError?: Error;

  constructor(messageOrError: string | Error) {
    if (messageOrError instanceof Error) {
      super(messageOrError.message);
      this.originalError = messageOrError;
    } else {
      super(messageOrError);
    }
    this.name = "AbortError";
  }
}

async function pRetry<T>(
  fn: () => Promise<T>,
  options: Options = {}
): Promise<T> {
  const {
    retries = 3,
    minTimeout = 1000,
    maxTimeout = 30000,
    factor = 2,
    onFailedAttempt,
  } = options;

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (error instanceof AbortError) {
        throw error.originalError || error;
      }

      lastError = error instanceof Error ? error : new Error(String(error));
      const retriesLeft = retries + 1 - attempt;
      const failedAttempt = new FailedAttemptError(
        lastError.message,
        attempt,
        retriesLeft
      );

      if (onFailedAttempt) {
        try {
          onFailedAttempt(failedAttempt);
        } catch (abortError) {
          if (abortError instanceof AbortError) {
            throw abortError.originalError || abortError;
          }
          throw abortError;
        }
      }

      if (retriesLeft === 0) {
        throw lastError;
      }

      const timeout = Math.min(
        minTimeout * Math.pow(factor, attempt - 1),
        maxTimeout
      );
      await new Promise((resolve) => setTimeout(resolve, timeout));
    }
  }

  throw lastError;
}

pRetry.AbortError = AbortError;

export default pRetry as typeof pRetry & { AbortError: typeof AbortError };
