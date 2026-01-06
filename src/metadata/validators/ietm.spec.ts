import {expect} from "chai";
import sinon from "sinon";

import {MetadataValidator} from "../metadata-validator.js";

import {IetmMetadata, ietmMetadataSchema, ietmMetadataValidator} from "./ietm.js";


describe("metadata-validators/ietm", () => {
	describe("ietmMetadataValidator", () => {
		it("uses the ietm metadata schema", () => {
			expect(ietmMetadataValidator).to.be.an.instanceOf(MetadataValidator);
			expect(ietmMetadataValidator.schema).to.equal(ietmMetadataSchema);
		});

		it("validates as the IetmMetadata type", () => {
			// This test is simply checking for type errors.
			// No need to call the actual validate method.
			sinon.stub(ietmMetadataValidator, "validate");

			// eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
			const result: IetmMetadata = ietmMetadataValidator.validate({});
		});
	});
});
