import {FromSchema, JSONSchema} from "json-schema-to-ts";


export const manualJsonSchema = {
	type: "object",
	additionalProperties: false,
	properties: {
		label: {type: "string"},
		title: {type: "string"},
		update: {type: "boolean", default: false},
		workPackageNames: true, // TODO: Remove when spike script no longer uses it.
	},
	required: [
		"label",
		"title",
	],
} as const satisfies JSONSchema;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ManualJson extends FromSchema<typeof manualJsonSchema> {}
