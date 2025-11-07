import {expect} from "chai";
import mockFs from "mock-fs";

import {MetadataSource} from "./metadata-source.js";


describe("MetadataSource", () => {
	describe("#read", ()=> {
		afterEach(() => {
			mockFs.restore();
		});

		it("reads the contents of the file as utf-8", async() => {
			// eslint-disable-next-line @typescript-eslint/naming-convention
			mockFs({"path/to/file": "file contents"});

			expect(await new MetadataSource("path/to/file").read()).to.equal("file contents");
		});

		it("resolves with undefined if the file does not exist", async() => {
			expect(await new MetadataSource("path/to/file").read()).to.be.undefined;
		});

		it("rejects for other file read errors", async() => {
			// Making a directory at the file path will cause EISDIR when the file is read.
			// This is just to make sure we're only catching ENOENT errors when reading.

			// This test will fail on FreeBSD because of different readFile behavior as described
			// in Node.js docs here:

			// https://nodejs.org/docs/latest-v22.x/api/fs.html#fsreadfilepath-options-callback

			// Most likely, nobody will ever be running these tests in FreeBSD, but this note
			// is included here just in case.

			// eslint-disable-next-line @typescript-eslint/naming-convention
			mockFs({"path/to/file": {}});

			await expect(new MetadataSource("path/to/file").read()).to.be.rejected;
		});
	});
});
