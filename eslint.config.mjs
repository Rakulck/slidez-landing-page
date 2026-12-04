import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

// eslint-config-next 16 ships native flat configs. The previous FlatCompat wrapper
// (compat.extends("next/core-web-vitals", "next/typescript")) crashes on it with a
// circular-structure error. Same rule sets, loaded directly.
const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [".next/*", "node_modules/*"],
  },
];

export default eslintConfig;
