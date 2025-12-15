import {mkdir, mkdtemp, rm, writeFile} from "node:fs/promises";
import {join as joinPath} from "node:path";

import {expect} from "chai";
import sinon from "sinon";
import tempDir from "temp-dir";

import {FileOps} from "./file-ops.js";
import {MetadataParser} from "./metadata-parser.js";
import {RawMetadata} from "./raw-metadata.js";


describe("RawMetadata", () => {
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

	describe("::fromFrontMatter", () => {
		let dir: string;
		let file: string;

		beforeEach(async() => {
			dir = await mkdtemp(joinPath(tempDir, "ietm-builder-test-"));
			file = joinPath(dir, "file");
		});

		afterEach(async() => {
			await rm(dir, {recursive: true, force: true});
		});

		it("creates an instance from the '---' delineated front matter of a file", async() => {
			await writeFile(file, "---foo\nfront\nmatter\n---\nother contents");

			expect(await RawMetadata.fromFrontMatter(file)).to.include({
				format: "foo",
				contents: "front\nmatter",
			});
		});

		it("resolves with undefined if the file does not exist", async() => {
			expect(await RawMetadata.fromFrontMatter(file)).to.be.undefined;
		});

		it("rejects for other file read errors", async() => {
			// Create a directory instead of a file.
			// This will cause EISDIR when read as a file.
			await mkdir(file);

			await expect(RawMetadata.fromFrontMatter(file)).to.be.rejected;
		});

		it("resolves with undefined if file does not start with `---`", async() => {
			await writeFile(file, "foo\nfront\nmatter\n---\nother contents");

			expect(await RawMetadata.fromFrontMatter(file)).to.be.undefined;
		});

		it("defaults to json format if none is specified on opening delimiter", async() => {
			await writeFile(file, "---\nfront\nmatter\n---\nother contents");

			expect(await RawMetadata.fromFrontMatter(file)).to.include({
				format: "json",
				contents: "front\nmatter",
			});
		});

		it("ignores trailing tabs and spaces on opening delimiter", async() => {
			await writeFile(file, "--- \t \nfront\nmatter\n---\nother contents");

			expect(await RawMetadata.fromFrontMatter(file)).to.include({
				format: "json",
				contents: "front\nmatter",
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
