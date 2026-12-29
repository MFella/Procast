---
trigger: model_decision
description: Rule should be applied, when any creation (not improvement) of function will be suggested
---

# Rule: Parameter Object Pattern

## Description

To keep your code clean and avoid errors related to argument order, enforce the use of the Parameter Object pattern.

## Constraints

- If a function or method requires more than 3 arguments, DO NOT define them as separate parameters.
- Instead, define a single configuration object (or interface in the case of TypeScript/Java).
- This object should be named `options`, `config`, or refer directly to the function name (e.g., `UserRegistrationParams`).
- Pass this object as the sole argument to the function.

Translated with DeepL.com (free version)

## Examples

### ❌ Wrong

function createUser(firstName, lastName, email, age, isAdmin) { ... }

### ✅ OK

function createUser(config) {
const { firstName, lastName, email, age, isAdmin } = config;
...
}
