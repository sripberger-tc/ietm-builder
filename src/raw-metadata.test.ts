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

	it("loads instances from files", async() => {
		const file = joinPath(testDir, "file.foo");
		const nonExisting = joinPath(testDir, "non-existing");
		await writeFile(file, "file contents");

		expect(await RawMetadata.fromFile(file)).to.include({
			format: "foo",
			contents: "file contents",
		});
		expect(await RawMetadata.fromFile(nonExisting)).to.be.undefined;
	});

	it("loads instances from front matter", async() => {
		const frontMatter = joinPath(testDir, "front-matter");
		await writeFile(frontMatter, "---foo\nfront\nmatter\n---\nother contents");

		const noFrontMatter = joinPath(testDir, "no-front-matter");
		await writeFile(noFrontMatter, "foo\nfront\nmatter\n---\nother contents");

		const nonExisting = joinPath(testDir, "non-existing");

		expect(await RawMetadata.fromFrontMatter(frontMatter)).to.include({
			format: "foo",
			contents: "front\nmatter",
		});
		expect(await RawMetadata.fromFrontMatter(noFrontMatter)).to.be.undefined;
		expect(await RawMetadata.fromFrontMatter(nonExisting)).to.be.undefined;
	});
});
