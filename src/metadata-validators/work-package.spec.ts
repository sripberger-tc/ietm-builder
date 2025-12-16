import {expect} from "chai";
import sinon from "sinon";

import {MetadataValidator} from "../metadata-validator.js";

import {
	WorkPackageMetadata,
	workPackageMetadataSchema,
	workPackageMetadataValidator,
} from "./work-package.js";


describe("metadata-validators/ietm", () => {
	describe("workPackageMetadataValidator", () => {
		it("uses the work package metadata schema", () => {
			expect(workPackageMetadataValidator).to.be.an.instanceOf(MetadataValidator);
			expect(workPackageMetadataValidator.schema).to.equal(workPackageMetadataSchema);
		});

		it("validates as the WorkPackageMetadata type", () => {
			// This test is simply checking for type errors.
			// No need to call the actual validate method.
			sinon.stub(workPackageMetadataValidator, "validate");

			// eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
			const result: WorkPackageMetadata = workPackageMetadataValidator.validate({});
		});
	});
});
