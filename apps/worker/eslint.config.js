// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  { ignores: ["dist/*", ".expo/*", "coverage/*"] },
  {
    rules: {
      "no-console": "error",
      // Never read secrets from the environment in app code.
      "no-restricted-syntax": [
        "error",
        { selector: "MemberExpression[object.object.name='process'][object.property.name='env'][property.name=/SECRET|SERVICE_ROLE/]", message: "No secrets in the mobile app." },
      ],
    },
  },
]);
