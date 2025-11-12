import {ValidateFunction} from "ajv";
import {expect} from "chai";
import {FromSchema, JSONSchema} from "json-schema-to-ts";
import sinon, {SinonStub, SinonStubbedInstance} from "sinon";
import VError from "verror"; // eslint-disable-line @typescript-eslint/naming-convention

import {Ajv, ajvWrapper} from "./ajv-wrapper.js";
import {NewMetadataValidator} from "./new-metadata-validator.js";


const fooSchema = {
	type: "object",
	properties: {
		foo: {type: "string"},
	},
} as const satisfies JSONSchema;
type Foo = FromSchema<typeof fooSchema>;

describe("MetadataValidatorNew", () => {
	let validator: NewMetadataValidator<Foo>;

	beforeEach(() => {
		validator = new NewMetadataValidator(fooSchema);
	});

	it("stores the provided json schema", () => {
		expect(validator.schema).to.equal(fooSchema);
	});

	describe("#validate", () => {
		let ajvValidate: SinonStub;
		let ajv: SinonStubbedInstance<Ajv>;
		let ajvConstructor: SinonStub;

		beforeEach(() => {
			ajv = sinon.createStubInstance(Ajv);
			ajvValidate = sinon.stub().named("ajvValidate").returns(true);
			ajv.compile.returns(ajvValidate as unknown as ValidateFunction);

			ajvConstructor = sinon.stub().returns(ajv);
			sinon.replace.usingAccessor(ajvWrapper, "Ajv", ajvConstructor as unknown as typeof Ajv);
		});

		it("validates the provided data using ajv, then returns it", () => {
			const data = {foo: "bar"};

			const result = validator.validate(data);

			expect(ajvConstructor).to.be.calledOnceWith({useDefaults: true, allErrors: true});
			expect(ajv.compile).to.be.calledOnceWith(validator.schema);
			expect(ajvValidate).to.be.calledOnceWithExactly(data);
			expect(result).to.equal(data);
		});

		it("throws an error containing ajv errors array if object is not valid", () => {
			ajvValidate.returns(false);
			const ajvErrors = [{some: "error"}, {other: "error"}];
			// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
			(ajvValidate as any).errors = ajvErrors;

			expect(() => {
				validator.validate({foo: "bar"});
			}).to.throw("Invalid metadata").that.satisfies((err: Error) => {
				expect(err.name).to.equal("invalid_metadata");
				expect(VError.info(err)).to.deep.equal({ajvErrors});
				return true;
			});
		});

		it("does not recompile schema on subequent calls", () => {
			validator.validate({foo: "bar"});
			validator.validate({foo: "baz"});

			expect(ajvConstructor).to.be.calledOnce;
			expect(ajv.compile).to.be.calledOnce;
		});
	});
});
