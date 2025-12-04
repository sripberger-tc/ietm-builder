import {FromSchema, JSONSchema} from "json-schema-to-ts";


export const fooSchema = {
	type: "object",
	properties: {
		foo: {type: "string"},
	},
} as const satisfies JSONSchema;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface Foo extends FromSchema<typeof fooSchema> {}
