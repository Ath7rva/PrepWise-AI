import { functionName } from "../data/problems";

const TIME_LIMIT = 5000;
const LOAD_LIMIT = 45000;
let worker;

/** Run a solution against every test. Resolves to one result per test. */
export function runTests(problem, language, code) {
  worker ??= new Worker(new URL("./runner.worker.js", import.meta.url), { type: "module" });
  const fail = (error) => problem.tests.map(() => ({ passed: false, error }));
  const current = worker;
  return new Promise((resolve) => {
    let timer;
    const stop = (message) => {
      current.terminate();
      if (worker === current) worker = null;
      resolve(fail(message));
    };
    // Python is downloaded on first use, so loading has its own, longer limit.
    timer = setTimeout(() => stop("The language could not be loaded. Check your connection and try again."), LOAD_LIMIT);
    current.onerror = () => {
      clearTimeout(timer);
      stop("The code could not be started.");
    };
    current.onmessage = ({ data }) => {
      clearTimeout(timer);
      if (data.type === "ready") timer = setTimeout(() => stop("Time limit exceeded. Look for an endless loop or a slow approach."), TIME_LIMIT);
      else resolve(data.results);
    };
    current.postMessage({ code, language, name: functionName(problem, language), tests: problem.tests, unordered: problem.unordered });
  });
}
