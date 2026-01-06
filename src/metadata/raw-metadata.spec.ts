import {expect} from "chai";
import sinon from "sinon";

import {FileOps} from "../file-ops.js";

import {FrontMatterReader} from "./front-matter-reader.js";
import {MetadataParser} from "./metadata-parser.js";
import {RawMetadata} from "./raw-metadata.js";


describe("RawMetadata", () => {
	describe("::fromFrontMatter", () => {
		it("creates an instance from a file using FrontMatterReader", async() => {
			const file = "/path/to/file";
			const frontMatterReader = sinon.createStubInstance(FrontMatterReader);
			const rawMetadata = new RawMetadata("foo", "front matter contents");
			frontMatterReader.read.resolves(rawMetadata);
			sinon.stub(FrontMatterReader, "forFile").withArgs(file).returns(frontMatterReader);

			expect(await RawMetadata.fromFrontMatter(file)).to.equal(rawMetadata);
		});
	});

	describe("::parseFrontMatter", () => {
		const file = "/path/to/file";

		it("parses an instance from a file's front matter", async() => {
			const rawMetadata = new RawMetadata("foo", "contents");
			const parsedContents = {bar: "baz"};
			sinon.stub(rawMetadata, "parse").returns(parsedContents);
			sinon.stub(RawMetadata, "fromFrontMatter").withArgs(file).resolves(rawMetadata);

			expect(await RawMetadata.parseFrontMatter(file)).to.equal(parsedContents);
		});

		it("resolves with undefined if instance is undefined", async() => {
			sinon.stub(RawMetadata, "fromFrontMatter").withArgs(file).resolves();

			expect(await RawMetadata.parseFrontMatter(file)).to.be.undefined;
		});
	});

	describe("::fromFile", () => {
		it("creates an instance from the extension and entire contents of a file", async() => {
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file.foo").resolves("file contents");

			expect(await RawMetadata.fromFile("/path/to/file.foo")).to.include({
				format: "foo",
				contents: "file contents",
			});
		});

		it("resolves with undefined if the file does not exist", async() => {
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file.foo").resolves();

			expect(await RawMetadata.fromFile("/path/to/file.foo")).to.be.undefined;
		});

		it("resolves with undefined if the file is empty", async() => {
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file.foo").resolves("");

			expect(await RawMetadata.fromFile("/path/to/file.foo")).to.be.undefined;
		});

		it("lowercases extension to determine the format", async() => {
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file.FOO").resolves("file contents");

			expect(await RawMetadata.fromFile("/path/to/file.FOO")).to.include({
				format: "foo",
				contents: "file contents",
			});
		});

		it("defaults to json format if there is no extension", async() => {
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file").resolves("file contents");

			expect(await RawMetadata.fromFile("/path/to/file")).to.include({
				format: "json",
				contents: "file contents",
			});
		});
	});

	describe("::parseFile", () => {
		const file = "/path/to/file";

		it("parses an instance from a file", async() => {
			const rawMetadata = new RawMetadata("foo", "contents");
			const parsedContents = {bar: "baz"};
			sinon.stub(rawMetadata, "parse").returns(parsedContents);
			sinon.stub(RawMetadata, "fromFile").withArgs(file).resolves(rawMetadata);

			expect(await RawMetadata.parseFile(file)).to.equal(parsedContents);
		});

		it("resolves with undefined if instance is undefined", async() => {
			sinon.stub(RawMetadata, "fromFile").withArgs(file).resolves();

			expect(await RawMetadata.parseFile(file)).to.be.undefined;
		});
	});

	describe("#parse", () => {
		it("parses contents with the appropriate parser", () => {
			const contents = "file contents";
			const parsedContents = {foo: "bar"};
			const fooParser = sinon.createStubInstance(MetadataParser);
			fooParser.parse.withArgs(contents).returns(parsedContents);
			sinon.stub(MetadataParser, "forFormat").withArgs("foo").returns(fooParser);

			expect(new RawMetadata("foo", contents).parse()).to.equal(parsedContents);
		});
	});
});
