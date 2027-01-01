/* Runs submitted code away from the page. The page stops this worker if it takes too long. */
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";

const describe = (error) => String(error?.message || error).split("\n").filter(Boolean).slice(-1)[0].slice(0, 300);

function prepareJavaScript(code, name) {
  const solve = new Function(`"use strict";\n${code}\n;return typeof ${name} === "function" ? ${name} : null;`)();
  if (!solve) throw new Error(`Keep a function called ${name}.`);
  return (args) => solve(...args);
}

async function preparePython(code, name) {
  if (!self.python) {
    const { loadPyodide } = await import(/* @vite-ignore */ `${PYODIDE}pyodide.mjs`);
    self.python = await loadPyodide({ indexURL: PYODIDE });
  }
  const scope = self.python.globals.get("dict")();
  self.python.runPython(code, { globals: scope });
  if (!scope.has(name)) throw new Error(`Keep a function called ${name}.`);
  self.python.runPython("import json as _json", { globals: scope });
  return (args) => {
    scope.set("_args", JSON.stringify(args));
    return JSON.parse(self.python.runPython(`_json.dumps(${name}(*_json.loads(_args)))`, { globals: scope }));
  };
}

const sorted = (value) => [...value].sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1));
const normal = (value, unordered) => JSON.stringify(unordered && Array.isArray(value) ? sorted(value.map((group) => (Array.isArray(group) ? sorted(group) : group))) : value);

self.onmessage = async ({ data: { code, language, name, tests, unordered } }) => {
  try {
    const solve = language === "python" ? await preparePython(code, name) : prepareJavaScript(code, name);
    self.postMessage({ type: "ready" });
    const results = tests.map(([args, expected]) => {
      try {
        const actual = solve(structuredClone(args));
        return { passed: normal(actual, unordered) === normal(expected, unordered), actual: actual === undefined ? "nothing" : JSON.stringify(actual) };
      } catch (error) {
        return { passed: false, error: describe(error) };
      }
    });
    self.postMessage({ type: "done", results });
  } catch (error) {
    self.postMessage({ type: "ready" });
    self.postMessage({ type: "done", results: tests.map(() => ({ passed: false, error: describe(error) })) });
  }
};
