import {mkdtemp, rm, writeFile} from "node:fs/promises";
import {join as joinPath} from "node:path";

import {expect} from "chai";
import sinon, {SinonStub} from "sinon";
import tmpDir from "temp-dir";

import {FileOps} from "./file-ops.js";


describe("FileOps", () => {
	describe("read", () => {
		let dir: string;

		beforeEach(async() => {
			dir = await mkdtemp(joinPath(tmpDir, "ietm-builder-test-"));
		});

		afterEach(async() => {
			await rm(dir, {recursive: true, force: true});
		});

		it("reads the contents of the provided file as utf-8", async() => {
			const file = joinPath(dir, "file");
			await writeFile(file, "file contents");

			expect(await FileOps.tryRead(file)).to.equal("file contents");
		});
	});

	describe("::tryRead", () => {
		let readStub: SinonStub;

		beforeEach(() => {
			readStub = sinon.stub(FileOps, "read");
		});

		it("resolves with file contents", async() => {
			readStub.withArgs("/path/to/file").resolves("file contents");

			expect(await FileOps.tryRead("/path/to/file")).to.equal("file contents");
		});

		it("resolves with undefined if file does not exist", async() => {
			readStub.withArgs("/path/to/file").rejects({code: "ENOENT"});

			expect(await FileOps.tryRead("/path/to/file")).to.be.undefined;
		});

		it("rejects for other file read errors", async() => {
			readStub.withArgs("/path/to/file").rejects({code: "something else"});

			await expect(FileOps.tryRead("/path/to/file")).to.be.rejected;
		});
	});
});
