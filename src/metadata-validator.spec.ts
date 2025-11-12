import {expect} from "chai";
import sinon, {SinonStub} from "sinon";

import {AjvManager} from "./ajv-manager.js";
import {ietmJsonSchema} from "./json-schemas/ietm.js";
import {manualJsonSchema} from "./json-schemas/manual.js";
import {workPackageJsonSchema} from "./json-schemas/work-package.js";
import {MetadataValidator} from "./metadata-validator.js";


describe("MetadataValidator", () => {
	describe("::create", () => {
		it("creates an instance initialized with AjvManager::create", () => {
			const createAjvManager = sinon.spy(AjvManager, "create");

			const result = MetadataValidator.create();

			expect(createAjvManager).to.be.calledOnce;
			expect(result.ajvManager).to.equal(createAjvManager.firstCall.returnValue);
		});
	});

	describe("::compile", () => {
		it("creates an instance with compiled schemas", () => {
			const validator = MetadataValidator.create();
			sinon.stub(MetadataValidator, "create").returns(validator);
			sinon.spy(validator, "compileSchemas");

			const result = MetadataValidator.compile();

			expect(result).to.equal(validator);
			expect(validator.compileSchemas).to.be.calledOnce;
		});
	});

	describe("#compileSchemas", () => {
		it("compiles json schemas for metadata files", () => {
			const validator = MetadataValidator.create();
			const compileSpy = sinon.spy(validator.ajvManager, "compile");

			validator.compileSchemas();

			expect(compileSpy).to.be.calledThrice;
			expect(compileSpy).to.be.calledWith("ietm", ietmJsonSchema);
			expect(compileSpy).to.be.calledWith("manual", manualJsonSchema);
			expect(compileSpy).to.be.calledWith("workPackage", workPackageJsonSchema);
		});
	});

	describe("#validateX methods", () =>{
		let validator: MetadataValidator;
		let validateStub: SinonStub;
		let data: unknown;

		beforeEach(() => {
			validator = MetadataValidator.create();
			validateStub = sinon.stub(validator.ajvManager, "validate").returnsArg(1);
			data = {foo: "bar"};
		});

		it("validates ietm metadata", () => {
			const result = validator.validateIetm(data);

			expect(validateStub).to.be.calledWith("ietm", data);
			expect(result).to.equal(data);
		});

		it("validates manual metadata", () => {
			const result = validator.validateManual(data);

			expect(validateStub).to.be.calledWith("manual", data);
			expect(result).to.equal(data);
		});

		it("validates work package metadata", () => {
			const result = validator.validateWorkPackage(data);

			expect(validateStub).to.be.calledWith("workPackage", data);
			expect(result).to.equal(data);
		});
	});
});
