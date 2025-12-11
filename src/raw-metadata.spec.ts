import {expect} from "chai";
import sinon from "sinon";

import {FileOps} from "./file-ops.js";
import {MetadataParser} from "./metadata-parser.js";
import {RawMetadata} from "./raw-metadata.js";


describe("RawMetadata", () => {
	describe("::fromFile", () => {
		it("creates an instance from a file", async() => {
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

	describe("::fromFrontMatter", () => {
		it("creates an instance from the delineated front matter of a file", async() => {
			const frontMatterContents = "Front matter with---\n" +
				"- some linebreaks and --- dashes in it\n" +
				"-- to make sure the end delimiter is working\n" +
				"--- it must be three dashes on their own line";

			const fileContents = `---foo\n${frontMatterContents}\n---\nother contents`;
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file").resolves(fileContents);

			expect(await RawMetadata.fromFrontMatter("/path/to/file")).to.include({
				format: "foo",
				contents: frontMatterContents,
			});
		});

		it("supports windows-style line endings for delimiters", async() => {
			const fileContents = "---foo\r\nfront\r\nmatter\r\n---\r\nother contents";
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file").resolves(fileContents);

			expect(await RawMetadata.fromFrontMatter("/path/to/file")).to.include({
				format: "foo",
				contents: "front\r\nmatter",
			});
		});

		it("ignores trailing spaces and tabs on delimiter lines", async() => {
			const fileContents = "---foo \t  \nfront matter\n---\t\t \nother contents";
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file").resolves(fileContents);

			expect(await RawMetadata.fromFrontMatter("/path/to/file")).to.include({
				format: "foo",
				contents: "front matter",
			});
		});

		it("resolves with undefined if the file does not exist", async() => {
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file.foo").resolves();

			expect(await RawMetadata.fromFrontMatter("/path/to/file.foo")).to.be.undefined;
		});

		it("resolves with undefined if the file has no front matter delimiters", async() => {
			const contents = "contents with no front matter";
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file.foo").resolves(contents);

			expect(await RawMetadata.fromFrontMatter("/path/to/file.foo")).to.be.undefined;
		});

		it("defaults to json if no format is specified in front delimiter", async() => {
			const fileContents = "---\nfront matter\n---\nother contents";
			sinon.stub(FileOps, "tryRead").withArgs("/path/to/file").resolves(fileContents);

			expect(await RawMetadata.fromFrontMatter("/path/to/file")).to.include({
				format: "json",
				contents: "front matter",
			});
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
