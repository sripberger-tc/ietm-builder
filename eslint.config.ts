import config from "@traincroft/eslint-config";


export default [
	...config,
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
