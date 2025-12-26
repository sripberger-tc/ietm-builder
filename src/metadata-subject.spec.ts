import {expect} from "chai";
import sinon, {SinonStub} from "sinon";

import {MetadataSourceList} from "./metadata-source-list.js";
import {MetadataSourceSpec} from "./metadata-source.js";
import {MetadataSubject} from "./metadata-subject.js";
import {MetadataValidator} from "./metadata-validator.js";
import {RawMetadata} from "./raw-metadata.js";
import {FooMetadata, fooValidator} from "./test-utils/foo-validator.js";


class FooSubject extends MetadataSubject<FooMetadata> {
	get metadataSources(): MetadataSourceSpec[] {
		return ["foo.json", "foo.json5"];
	}

	get metadataValidator(): MetadataValidator<FooMetadata> {
		return fooValidator;
	}
}

describe("MetadataSubject", () => {
	describe("#getMetadata", () => {
		let subject: FooSubject;
		let sources: MetadataSourceList;
		let raw: RawMetadata;
		let readFirstStub: SinonStub;
		let parsed: unknown;
		let validated: FooMetadata;

		beforeEach(() => {
			subject = new FooSubject();

			sources = new MetadataSourceList();
			sinon.stub(MetadataSourceList, "fromSpecs")
				.withArgs(["foo.json", "foo.json5"])
				.returns(sources);

			raw = new RawMetadata("raw format", "raw contents");
			readFirstStub = sinon.stub(sources, "readFirst").resolves(raw);

			parsed = {foo: "bar"};
			sinon.stub(raw, "parse").returns(parsed);

			validated = {foo: "bar"};
			sinon.stub(fooValidator, "validate").withArgs(parsed).returns(validated);
		});

		it("fetches validated metadata from the first found source", async() => {
			expect(await subject.getMetadata()).to.equal(validated);
		});

		it("does not re-fetch on subsquent calls", async() => {
			await subject.getMetadata();

			expect(await subject.getMetadata()).to.equal(validated);

			expect(readFirstStub).to.be.calledOnce;
		});

		it("rejects if no metadata sources are found", async() => {
			readFirstStub.resolves();

			await subject.getMetadata().then(() => {
				throw new Error("Promise should have rejected");
			}, (err: Error) => {
				expect(err.message).to.include("Metadata not found");
				expect(err.name).to.equal("metadata_not_found");
			});
		});
	});
});
