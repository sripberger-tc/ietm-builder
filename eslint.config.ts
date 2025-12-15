import config from "@traincroft/eslint-config";


export default [
	...config,
	{
		rules: {
			"@typescript-eslint/switch-exhaustiveness-check": ["error", {
				considerDefaultExhaustiveForUnions: true,
			}],
		},
	},
	{
		languageOptions: {
			parserOptions: {
				projectService: {
					allowDefaultProject: ["eslint.config.ts"],
				},
				tsconfigRootDir: import.meta.dirname,
			},
		},
	},
];
