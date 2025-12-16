import {FromSchema, JSONSchema} from "json-schema-to-ts";

import {MetadataValidator} from "../metadata-validator.js";


export const ietmMetadataSchema = {
	type: "object",
	additionalProperties: false,
	properties: {
		title: {type: "string"},
		productCode: {type: "string"},
		version: {type: "number"},
		revision: {type: "string"},
		date: {type: "string"},
	},
	required: [
		"title",
		"productCode",
		"version",
		"revision",
		"date",
	],
} as const satisfies JSONSchema;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface IetmMetadata extends FromSchema<typeof ietmMetadataSchema> {}

export const ietmMetadataValidator = new MetadataValidator<IetmMetadata>(ietmMetadataSchema);
