# SailPoint API Linter

The SailPoint API Linter extends [spectral](https://meta.stoplight.io/docs/spectral/ZG9jOjYx-overview) an API specification linting tool that uses custom built rulesets to lint API specifications in order to provide feedback on what rules "Must" and "Should" be followed in API specifications. For a list of our API Guidelines refer to: [SailPoint API Guidelines](https://sailpoint-oss.github.io/sailpoint-api-guidelines/#table-of-contents)

## Installation

For installation instructions see the spectral installation document: [How to install spectral](https://meta.stoplight.io/docs/spectral/ZG9jOjYyMDc0Mw-installation)

`npm install -g @stoplight/spectral-cli`

## Rulesets

We have split up our rules to run on the root level API spec, path operations, and schema objects. We did this in order to provide targeted results to a single file so that our teams could manage the results of the linter instead of receiving an unmanageable set of errors for the entire API spec.

### Root Ruleset

The root ruleset will lint various rules on the root object, for example the info object, tags, paths etc.

An example command to run on the root API specification:

```
spectral lint ~/path-to-spec/api-spec.yaml --ruleset https://raw.githubusercontent.com/sailpoint-oss/api-linter/main/root-ruleset.yaml
```

#### Contract tests for each API

The `api-must-have-contract-tests` rule applies to the root file of an API collection, `apis/<name>/openapi.yaml`. The rule reports an error if `apis/<name>/tests/` has no `*.test.mts` file. The contract test runner in `api-specs/contract-tests` finds the tests with the same pattern.

The PR lint runs the root ruleset on each changed `openapi.yaml` file. A PR that adds a new API adds its `openapi.yaml` file, so the rule makes sure that the new API has contract tests. The rule does not apply to the `sailpoint-api.*.yaml` files.

If an API cannot have contract tests, turn off the rule in `info` of its `openapi.yaml` file, and give the reason:

```yaml
info:
  x-sailpoint-lint-ignore:
    api-must-have-contract-tests: The API needs credentials that the test tenant cannot get.
```

### Path Ruleset

The path ruleset will lint specific rules on the operation level [GET, POST, PATCH, PUT] specifications. Some rules include making sure parameters have examples, that integer and double types have a valid format specified, and security is defined on how to access the endpoints.

An example command for running the path ruleset:

```
spectral lint ~/path-to-spec/path.yaml --ruleset https://raw.githubusercontent.com/sailpoint-oss/api-linter/main/path-ruleset.yaml --ignore-unknown-format
```

### Schema Ruleset

The Schema ruleset will lint the schema objects used in the API specification. Examples include checking that each property has an example and description, and that the object has a required key specifying what properties in the schema are required.

An example command for running the schema ruleset:

```
spectral lint ~/path-to-spec/schema.yaml --ruleset https://raw.githubusercontent.com/sailpoint-oss/api-linter/main/schema-ruleset.yaml --ignore-unknown-format
```

## Using the Linter

Typically, contributions to the SailPoint OpenAPI specification involve creating a branch of the API specification in Git and making changes within the branch. Rather than having to manually run the linter on each file that was changed in the branch, we have provided [lint.sh](./lint.sh), which will automatically run the linter on only the files that have changed in the branch. To use this script, make sure you are on the correct branch of the API specification repo and run the following command in the root project directory:

```sh
sh /path/to/lint.sh
```

Or use the parallel lint script to greatly speed up the linting process:

```sh
sh /path/to/lint-parallel.sh
```

This script uses the git command `git diff --name-only HEAD master` to print the file paths that have changed, and then it loops through each file and applies the appropriate ruleset based on whether the file is a root spec file, path file, or schema file. This script also has the benefit of referencing the rule files directly from this GitHub repository, so it will always apply the latest rules without the user having to download or synchronize any files.

## Understanding the Linter Results

The linter will print every problem it finds to stdout. The following is an example of this output:
![image](https://user-images.githubusercontent.com/75683148/139263011-b9ef3881-6482-4c64-8b29-07a3aafab021.png)
The linter will print the path to the file that it linted, one or more problems, and then a summary of problems. Each problem line can be broken down as follows:

1. `20:13` indicates the line and character in the file where the problem was found.
2. `error` indicates the severity of the problem found. `error` translates to a `MUST` in the [API guidelines](https://sailpoint-oss.github.io/sailpoint-api-guidelines/), `warn` translates to `SHOULD`, and `info` translates`to`MAY`.
3. `path-must-define-specific-response-codes` is the name of the rule in the API guidelines that has been violated.
4. `Rule 151:` is the rule number in the API guidelines. You can use this number to look up more information about that rule in the guidelines.
5. `Operation must have the following ...` is a detailed description of the violation

If the linter reports no problems, then the spec has passed the linter.

## Turning Off a Rule in a Spec

If a rule does not fit one part of a spec, add the `x-sailpoint-lint-ignore` extension to the node that the rule reports, or to one of its parents. Each key is a rule name, and each value is the reason. A key without a reason does not turn off the rule.

```yaml
get:
  operationId: listWorkflowTriggerTypes
  x-sailpoint-lint-ignore:
    path-list-endpoints-must-support-pagination: The list has at most 5 entries, so it needs no pagination.
```

The extension turns off the rule for that node and for all nodes below it. Put it on an operation or on a schema, not at the root of a path file. At the root of a path file, the linter reads each key as an operation.

Only the PR comment action and the sample tests apply the extension. Spectral has no way to turn off a rule from inside a spec, so `spectral lint`, `lint.sh` and `lint-parallel.sh` still report the problem.

## Local Development

You will need to clone an api-specs repo for local development.

An example command for running with a local version of the path ruleset:

```
spectral lint ~/path-to-spec/path.yaml --ruleset path-ruleset.yaml --ignore-unknown-format
```

Forward slashes must be used in the filepath to the yaml file on Windows systems:

Relative path:

```
spectral lint ../cloud-api-client-common/api-specs/src/main/yaml/v3/paths/identity-profiles.yaml --ruleset path-ruleset.yaml --ignore-unknown-format
```

Absolute path

```
spectral lint C:/users/username/documents/git/cloud-api-client-common/api-specs/src/main/yaml/v3/paths/identity-profiles.yaml --ruleset path-ruleset.yaml --ignore-unknown-format
```

## Testing for Local Development

Each rule is tested with sample OpenAPI files in the `samples/` folder. To add or run the samples, read [samples/README.md](samples/README.md).

To pick and run tests from a menu, run `npm run visual-test` from the repo root.
