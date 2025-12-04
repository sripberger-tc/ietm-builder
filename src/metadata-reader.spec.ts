import {expect} from "chai";
import json5 from "json5";
import mockFs from "mock-fs";
import sinon from "sinon";

import {MetadataReader} from "./metadata-reader.js";
import {MetadataValidator} from "./metadata-validator.js";
import {fooSchema, Foo} from "./test-utils/foo-schema.js";


describe("MetadataReader", () => {
	let reader: MetadataReader<Foo>;
	let validator: MetadataValidator<Foo>;

	beforeEach(() => {
		reader = new MetadataReader(fooSchema);
		({validator} = reader);
	});

	it("creates a MetadataValidator with the provided schema", () => {
		expect(validator).to.be.an.instanceOf(MetadataValidator);
		expect(validator.schema).to.equal(fooSchema);
	});

	describe("#read", () => {
		const file = "/path/to/metadata/file";
		const contents = "metadata file contents";
		const metadata = {foo: "bar"};

		beforeEach(() => {
			mockFs({[file]: contents});
			sinon.stub(json5, "parse").withArgs(contents).returns(metadata);
			sinon.stub(validator, "validate").returnsArg(0);
		});

		afterEach(() => {
			mockFs.restore();
		});

		it("resolves with parsed and validated metadata from file", async() => {
			const result = await reader.read(file);

			expect(validator.validate).to.be.calledOnceWith(metadata);
			expect(result).to.equal(metadata);
		});
	});
});
