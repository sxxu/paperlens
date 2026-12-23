type LimitFunction = <T>(fn: () => Promise<T>) => Promise<T>;

export default function pLimit(concurrency: number): LimitFunction {
  const queue: Array<() => void> = [];
  let activeCount = 0;

  const next = () => {
    activeCount--;
    if (queue.length > 0) {
      const run = queue.shift()!;
      run();
    }
  };

  const run = async <T>(fn: () => Promise<T>): Promise<T> => {
    activeCount++;
    try {
      const result = await fn();
      return result;
    } finally {
      next();
    }
  };

  const enqueue = <T>(fn: () => Promise<T>): Promise<T> => {
    return new Promise((resolve, reject) => {
      const runFn = () => {
        run(fn).then(resolve, reject);
      };

      if (activeCount < concurrency) {
        runFn();
      } else {
        queue.push(runFn);
      }
    });
  };

  return enqueue;
}
