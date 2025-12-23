import {expect} from "chai";
import sinon from "sinon";

import {MetadataSource} from "./metadata-source.js";
import {RawMetadata} from "./raw-metadata.js";


describe("MetadataSource", () => {
	describe("::fromSpec", () => {
		it("creates an instance from an object spec", () => {
			expect(MetadataSource.fromSpec({
				file: "/path/to/file",
				isFrontMatter: true,
			})).to.include({
				file: "/path/to/file",
				isFrontMatter: true,
			});
		});

		it("defaults isFrontMatter to false", () => {
			expect(MetadataSource.fromSpec({
				file: "/path/to/file",
			})).to.include({
				file: "/path/to/file",
				isFrontMatter: false,
			});
		});

		it("creates an instance from a string spec", () => {
			expect(MetadataSource.fromSpec("/path/to/file")).to.include({
				file: "/path/to/file",
				isFrontMatter: false,
			});
		});
	});

	describe("#read", () => {
		const file = "/path/to/file";
		let rawFromFile: RawMetadata;
		let rawFromFrontMatter: RawMetadata;

		beforeEach(() => {
			rawFromFile = new RawMetadata("format", "file contents");
			sinon.stub(RawMetadata, "fromFile").withArgs(file).resolves(rawFromFile);

			rawFromFrontMatter = new RawMetadata("format", "front matter contents");
			sinon.stub(RawMetadata, "fromFrontMatter").withArgs(file).resolves(rawFromFrontMatter);
		});

		it("reads raw metadata from a file", async() => {
			expect(await new MetadataSource(file).read()).to.equal(rawFromFile);
		});

		it("reads raw metadata from front matter", async() => {
			expect(await new MetadataSource(file, true).read()).to.equal(rawFromFrontMatter);
		});
	});
});
