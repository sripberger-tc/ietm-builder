import {FromSchema, JSONSchema} from "json-schema-to-ts";


export const ietmJsonSchema = {
	type: "object",
	additionalProperties: false,
	properties: {
		title: {type: "string"},
		productCode: {type: "string"},
		version: {type: "number"},
		revision: {type: "string"},
		date: {type: "string"},
		manualGroups: true, // TODO: Remove when spike script no longer uses it.
	},
	required: [
		"title",
		"productCode",
		"version",
		"revision",
		"date",
	],
} as const satisfies JSONSchema;
export type IetmJson = FromSchema<typeof ietmJsonSchema>;
