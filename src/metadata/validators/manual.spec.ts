import {expect} from "chai";
import sinon from "sinon";

import {MetadataValidator} from "../metadata-validator.js";

import {ManualMetadata, manualMetadataSchema, manualMetadataValidator} from "./manual.js";


describe("metadata-validators/ietm", () => {
	describe("manualMetadataValidator", () => {
		it("uses the manual metadata schema", () => {
			expect(manualMetadataValidator).to.be.an.instanceOf(MetadataValidator);
			expect(manualMetadataValidator.schema).to.equal(manualMetadataSchema);
		});

		it("validates as the ManualMetadata type", () => {
			// This test is simply checking for type errors.
			// No need to call the actual validate method.
			sinon.stub(manualMetadataValidator, "validate");

			// eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
			const result: ManualMetadata = manualMetadataValidator.validate({});
		});
	});
});
