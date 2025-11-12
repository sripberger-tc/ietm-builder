import {expect} from "chai";
import {FromSchema, JSONSchema} from "json-schema-to-ts";

import {MetadataLoader} from "./metadata-loader.js";
import {MetadataValidator} from "./metadata-validator.js";


const fooSchema = {
	type: "object",
	properties: {
		foo: {type: "string"},
	},
} as const satisfies JSONSchema;
type Foo = FromSchema<typeof fooSchema>;

describe("MetadataLoader", () => {
	let loader: MetadataLoader<Foo>;

	beforeEach(() => {
		loader = new MetadataLoader(fooSchema);
	});

	it("creates and stores a MetadataValidator using the provided json schema", () => {
		expect(loader.validator)
			.to.be.an.instanceOf(MetadataValidator)
			.with.property("schema", fooSchema);
	});
});
