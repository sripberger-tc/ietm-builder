import {mkdtemp, rm, writeFile} from "node:fs/promises";
import {join as joinPath} from "node:path";

import {expect} from "chai";
import tempDir from "temp-dir";

import {RawMetadata} from "./raw-metadata.js";


describe("RawMetadata", () => {
	let testDir: string;

	beforeEach(async() => {
		testDir = await mkdtemp(joinPath(tempDir, "ietm-builder-test-"));
	});

	afterEach(async() => {
		await rm(testDir, {recursive: true, force: true});
	});

	it("parses json metadata", async() => {
		const jsonFile = joinPath(testDir, "file.json");
		await writeFile(jsonFile, "{\"foo\":\"bar\"}");

		const frontMatterFile = joinPath(testDir, "file");
		await writeFile(frontMatterFile, "---json\n{\"baz\":\"qux\"}\n---\nother contents");

		expect(await RawMetadata.parseFile(jsonFile)).to.deep.equal({foo: "bar"});
		expect(await RawMetadata.parseFrontMatter(frontMatterFile)).to.deep.equal({baz: "qux"});
	});

	it("parses json5 metadata", async() => {
		const jsonFile = joinPath(testDir, "file.json5");
		await writeFile(jsonFile, "{foo:\"bar\"}");

		const frontMatterFile = joinPath(testDir, "file");
		await writeFile(frontMatterFile, "---json5\n{baz:\"qux\"}\n---\nother contents");

		expect(await RawMetadata.parseFile(jsonFile)).to.deep.equal({foo: "bar"});
		expect(await RawMetadata.parseFrontMatter(frontMatterFile)).to.deep.equal({baz: "qux"});
	});

	it("parses yaml metadata", async() => {
		const jsonFile = joinPath(testDir, "file.yaml");
		await writeFile(jsonFile, "foo: bar");

		const frontMatterFile = joinPath(testDir, "file");
		await writeFile(frontMatterFile, "---yaml\nbaz: qux\n---\nother contents");

		expect(await RawMetadata.parseFile(jsonFile)).to.deep.equal({foo: "bar"});
		expect(await RawMetadata.parseFrontMatter(frontMatterFile)).to.deep.equal({baz: "qux"});
	});

	it("returns undefined for non-existing metadata", async() => {
		const nonExistingFile = joinPath(testDir, "non-existing");

		const noFrontMatterFile = joinPath(testDir, "no-front-matter");
		await writeFile(noFrontMatterFile, "foo\nfront\nmatter\n---\nother contents");

		expect(await RawMetadata.parseFile(nonExistingFile)).to.be.undefined;
		expect(await RawMetadata.parseFrontMatter(nonExistingFile)).to.be.undefined;
		expect(await RawMetadata.parseFrontMatter(noFrontMatterFile)).to.be.undefined;
	});
});
