import {EventEmitter} from "node:events";
import {Interface as ReadLineInterface} from "node:readline";

import {expect} from "chai";
import sinon, {SinonSpy} from "sinon";

import {FileOps} from "../file-ops.js";

import {FrontMatterReader} from "./front-matter-reader.js";
import {LineReaderError, LineReaderEvents} from "./line-reader.js";


class TestLineReader extends EventEmitter<LineReaderEvents> {
	close(): void {} // eslint-disable-line @typescript-eslint/no-empty-function
}

describe("FrontMatterReader", () => {
	describe("::forFile", () => {
		it("creates and instance with a line reader for the provided file", () => {
			const file = "/path/to/file";
			const lineReader = new TestLineReader() as unknown as ReadLineInterface;
			sinon.stub(FileOps, "createLineReader").withArgs(file).returns(lineReader);

			expect(FrontMatterReader.forFile(file).lineReader).to.equal(lineReader);
		});
	});

	describe("#read", () => {
		let lineReader: TestLineReader;
		let closeSpy: SinonSpy;
		let emitSpy: SinonSpy;
		let reader: FrontMatterReader;

		beforeEach(() => {
			lineReader = new TestLineReader();
			closeSpy = sinon.spy(lineReader, "close");
			emitSpy = sinon.spy(lineReader, "emit");

			reader = new FrontMatterReader(lineReader);
		});

		it("reads raw front matter emitted from the line reader", async() => {
			const readPromise = reader.read();

			lineReader.emit("line", "---foo");
			lineReader.emit("line", "Front matter contents");
			lineReader.emit("line", "More front matter contents");
			lineReader.emit("line", "---");
			lineReader.emit("line", "Other contents");
			lineReader.emit("line", "More contents");
			lineReader.emit("close");


			expect(await readPromise).to.include({
				format: "foo",
				contents: "Front matter contents\nMore front matter contents",
			});
			expect(closeSpy).to.be.called;
			expect(closeSpy.firstCall).to.be.calledAfter(emitSpy.getCall(3));
			expect(closeSpy.firstCall).to.be.calledBefore(emitSpy.getCall(4));
		});

		it("lowercases and trims whitespace from the format", async() => {
			const readPromise = reader.read();

			lineReader.emit("line", "---  \t FOO  \t ");
			lineReader.emit("line", "Front matter contents");
			lineReader.emit("line", "---");
			lineReader.emit("close");

			expect(await readPromise).to.include({
				format: "foo",
				contents: "Front matter contents",
			});
		});

		it("uses json as the default format", async() => {
			const readPromise = reader.read();

			lineReader.emit("line", "--- \t");
			lineReader.emit("line", "Front matter contents");
			lineReader.emit("line", "---");
			lineReader.emit("close");

			expect(await readPromise).to.include({
				format: "json",
				contents: "Front matter contents",
			});
		});

		it("resolves with undefined if the first line does not begin with ---", async() => {
			const readPromise = reader.read();

			lineReader.emit("line", "--Some contents");
			lineReader.emit("line", "More contents");
			lineReader.emit("line", "Yet more contents");
			lineReader.emit("close");

			expect(await readPromise).to.be.undefined;
			expect(closeSpy).to.be.called;
			expect(closeSpy.firstCall).to.be.calledAfter(emitSpy.getCall(0));
			expect(closeSpy.firstCall).to.be.calledBefore(emitSpy.getCall(1));
		});

		it("resolves with undefined if the line reader closes before end delimiter", async() => {
			const readPromise = reader.read();

			lineReader.emit("line", "---");
			lineReader.emit("line", "More contents");
			lineReader.emit("line", "Yet more contents");
			lineReader.emit("line", "fake end delimiter---");
			lineReader.emit("close");

			expect(await readPromise).to.be.undefined;
		});

		it("rejects if the line reader emits an error", async() => {
			const readPromise = reader.read();
			const error: LineReaderError = new Error("Some read error");
			error.code = "some error code";

			lineReader.emit("line", "--- \t");
			lineReader.emit("line", "Contents");
			lineReader.emit("error", error);
			lineReader.emit("line", "More contents");
			lineReader.emit("close");

			await expect(readPromise).to.be.rejectedWith(error);
			expect(closeSpy).to.be.called;
			expect(closeSpy.firstCall).to.be.calledAfter(emitSpy.getCall(2));
			expect(closeSpy.firstCall).to.be.calledBefore(emitSpy.getCall(3));
		});

		it("resolves with undefined if the emitted error has the ENOENT code", async() => {
			const readPromise = reader.read();
			const error: LineReaderError = new Error("Some read error");
			error.code = "ENOENT";

			lineReader.emit("error", error);
			lineReader.emit("close");

			expect(await readPromise).to.be.undefined;
			expect(closeSpy).to.be.called;
			expect(closeSpy.firstCall).to.be.calledAfter(emitSpy.getCall(0));
			expect(closeSpy.firstCall).to.be.calledBefore(emitSpy.getCall(1));
		});
	});
});
