import {expect} from "chai";
import sinon from "sinon";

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

	describe("#validateIetm", () => {
		it("validates ietm metadata", () => {
			const validator = MetadataValidator.create();
			const validateStub = sinon.stub(validator.ajvManager, "validate").returnsArg(1);
			const data = {foo: "bar"};

			const result = validator.validateIetm(data);

			expect(validateStub).to.be.calledOnceWith("ietm", data);
			expect(result).to.equal(data);
		});
	});

	describe("#validateManual", () => {
		it("validates manual metadata", () => {
			const validator = MetadataValidator.create();
			const validateStub = sinon.stub(validator.ajvManager, "validate").returnsArg(1);
			const data = {foo: "bar"};

			const result = validator.validateManual(data);

			expect(validateStub).to.be.calledOnceWith("manual", data);
			expect(result).to.equal(data);
		});
	});

	describe("#validateWorkPackage", () => {
		it("validates manual metadata", () => {
			const validator = MetadataValidator.create();
			const validateStub = sinon.stub(validator.ajvManager, "validate").returnsArg(1);
			const data = {foo: "bar"};

			const result = validator.validateWorkPackage(data);

			expect(validateStub).to.be.calledOnceWith("workPackage", data);
			expect(result).to.equal(data);
		});
	});
});
