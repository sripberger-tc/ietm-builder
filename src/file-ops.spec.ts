import {mkdtemp, rm, writeFile} from "node:fs/promises";
import {join as joinPath} from "node:path";
import readLine from "node:readline";
import {Readable} from "node:stream";

import {expect} from "chai";
import sinon, {SinonStub} from "sinon";
import tmpDir from "temp-dir";

import {FileOps} from "./file-ops.js";


describe("FileOps", () => {
	let testDir: string;
	let testFile: string;

	beforeEach(async() => {
		testDir = await mkdtemp(joinPath(tmpDir, "ietm-builder-test-"));
		testFile = joinPath(testDir, "file");

		await writeFile(testFile, "file contents");
	});

	afterEach(async() => {
		await rm(testDir, {recursive: true, force: true});
	});

	describe("::read", () => {
		it("reads the contents of the provided file as utf-8", async() => {
			expect(await FileOps.read(testFile)).to.equal("file contents");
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

	describe("::createReadStream", () => {
		it("returns a readable stream for the provided file", async() => {
			expect(await readableToString(FileOps.createReadStream(testFile)))
				.to.equal("file contents");
		});
	});

	describe("::createLineReader", () => {
		it("returns a line reader for the provided file", () => {
			const file = "/path/to/file";
			const readStream = Readable.from("input data");
			sinon.stub(FileOps, "createReadStream").withArgs(file).returns(readStream);
			const createInterface = sinon.spy(readLine, "createInterface");

			const result = FileOps.createLineReader(file);

			expect(createInterface).to.be.calledOnceWith({input: readStream, crlfDelay: Infinity});
			expect(result).to.equal(createInterface.firstCall.returnValue);
		});
	});
});

async function readableToString(readable: Readable): Promise<string> {
	return new Promise<string>((resolve, reject) => {
		const chunks: Buffer<any>[] = [];
		readable.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
		readable.on("error", (err) => reject(err));
		readable.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8")));
	});
}
