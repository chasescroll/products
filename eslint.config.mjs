import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import checkFile from "eslint-plugin-check-file";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
    baseDirectory: __dirname,
});

const eslintConfig = [
    ...compat.extends("next/core-web-vitals", "next/typescript"),
    {
        ignores: [
            ".next/**",
            "node_modules/**",
            "coverage/**",
            "src/svg/**",
        ],
    },
    {
        files: ["src/**/*.{ts,tsx}"],
        ignores: [
            "src/constants/urls.ts",
            "src/constants/urls.test.ts",
            "src/test/**",
            "src/svg/**",
        ],
        rules: {
            "no-restricted-syntax": [
                "error",
                {
                    selector: "Literal[value=/^(https?:|mailto:|wss?:)/i]",
                    message:
                        "Do not hardcode URLs. Define and import them from '@/constants/urls'.",
                },
            ],
        },
    },
    {
        files: [
            "src/features/**/*.{ts,tsx}",
            "src/constants/**/*.{ts,tsx}",
            "src/lib/**/*.{ts,tsx}",
            "src/store/**/*.{ts,tsx}",
            "src/types/**/*.{ts,tsx}",
            "src/utils/**/*.{ts,tsx}",
            "src/hooks/**/*.{ts,tsx}",
            "src/test/**/*.{ts,tsx}",
            "src/components/custom/**/*.{ts,tsx}",
        ],
        plugins: {
            "check-file": checkFile,
        },
        rules: {
            "check-file/filename-naming-convention": [
                "error",
                {
                    "**/*.{ts,tsx}": "CAMEL_CASE",
                },
                {
                    ignoreMiddleExtensions: true,
                },
            ],
            "check-file/folder-naming-convention": [
                "error",
                {
                    "src/features/**/": "CAMEL_CASE",
                },
            ],
        },
    },
];

export default eslintConfig;
