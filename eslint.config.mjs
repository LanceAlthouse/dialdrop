import next from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  {
    ignores: ["public/sw.js"],
  },
  ...next,
];

export default eslintConfig;
