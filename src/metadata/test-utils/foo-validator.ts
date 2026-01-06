import {FromSchema, JSONSchema} from "json-schema-to-ts";

import {MetadataValidator} from "../metadata-validator.js";


export const fooMetadataSchema = {
	type: "object",
	properties: {
		foo: {type: "string"},
	},
} as const satisfies JSONSchema;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface FooMetadata extends FromSchema<typeof fooMetadataSchema> {}

export const fooValidator = new MetadataValidator<FooMetadata>(fooMetadataSchema);
