import {FromSchema, JSONSchema} from "json-schema-to-ts";

import {MetadataValidator} from "../metadata-validator.js";


export const manualMetadataSchema = {
	type: "object",
	additionalProperties: false,
	properties: {
		label: {type: "string"},
		title: {type: "string"},
		update: {type: "boolean", default: false},
	},
	required: [
		"label",
		"title",
	],
} as const satisfies JSONSchema;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ManualMetadata extends FromSchema<typeof manualMetadataSchema> {}

export const manualMetadataValidator = new MetadataValidator<ManualMetadata>(manualMetadataSchema);
