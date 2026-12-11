import fs from "node:fs";
import path from "node:path";
import { RulesetFunctionContext } from "@stoplight/spectral-core";
import { createOptionalContextRulesetFunction } from "./createOptionalContextRulesetFunction.js";

// Each API collection in api-specs/src/main/yaml/apis/<name>/ must have
// contract tests in apis/<name>/tests/. The contract test runner
// (api-specs/contract-tests/run.ts) finds the tests with the glob
// <name>/tests/**/*.test.mts, so this check uses the same pattern.
//
// The rule runs on the root file of a collection (openapi.yaml). The rule
// does nothing for other root files, for example sailpoint-api.v3.yaml.

const TEST_FILE = /\.test\.mts$/;

function hasContractTests(testsDir: string): boolean {
  if (!fs.existsSync(testsDir) || !fs.statSync(testsDir).isDirectory()) return false;
  const files = fs.readdirSync(testsDir, { recursive: true }) as string[];
  return files.some((file) => TEST_FILE.test(file));
}

export default createOptionalContextRulesetFunction(
  {
    input: null,
    options: null,
  },
  (_targetVal: unknown, _options: null, context: RulesetFunctionContext) => {
    const source = context?.document?.source;
    if (!source) return [];

    const collectionDir = path.dirname(source);
    if (path.basename(path.dirname(collectionDir)) !== "apis") return [];

    const api = path.basename(collectionDir);
    if (hasContractTests(path.join(collectionDir, "tests"))) return [];

    return [
      {
        message:
          `The API "${api}" has no contract tests. ` +
          `Add a test file at apis/${api}/tests/${api}.test.mts. ` +
          `To learn how to write the tests, read api-specs/contract-tests/README.md`,
        path: ["info"],
      },
    ];
  },
);
