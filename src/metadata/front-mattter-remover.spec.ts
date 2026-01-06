import {EventEmitter} from "node:events";
import {Interface as ReadLineInterface} from "node:readline";

import {expect} from "chai";
import sinon from "sinon";

import {FileOps} from "../file-ops.js";

import {FrontMatterRemover} from "./front-mattter-remover.js";
import {LineReaderError, LineReaderEvents} from "./line-reader.js";


class TestLineReader extends EventEmitter<LineReaderEvents> {
	close(): void {} // eslint-disable-line @typescript-eslint/no-empty-function
}

describe("FrontMatterRemover", () => {
	describe("::forFile", () => {
		it("creates and instance with a line reader for the provided file", () => {
			const file = "/path/to/file";
			const lineReader = new TestLineReader() as unknown as ReadLineInterface;
			sinon.stub(FileOps, "createLineReader").withArgs(file).returns(lineReader);

			expect(FrontMatterRemover.forFile(file).lineReader).to.equal(lineReader);
		});
	});


	describe("#read", () => {
		let lineReader: TestLineReader;
		let remover: FrontMatterRemover;

		beforeEach(() => {
			lineReader = new TestLineReader();
			remover = new FrontMatterRemover(lineReader);
		});

		it("reads lines after front matter emitted from the line reader", async() => {
			const readPromise = remover.read();

			lineReader.emit("line", "---foo");
			lineReader.emit("line", "Front matter contents");
			lineReader.emit("line", "More front matter contents");
			lineReader.emit("line", "---asdf");
			lineReader.emit("line", "Other contents");
			lineReader.emit("line", "More contents");
			lineReader.emit("close");


			expect(await readPromise).to.equal("Other contents\nMore contents");
		});

		it("resolves with entire contents if the first line does not begin with ---", async() => {
			const readPromise = remover.read();

			lineReader.emit("line", "--Some contents");
			lineReader.emit("line", "More contents");
			lineReader.emit("line", "Yet more contents");
			lineReader.emit("close");

			expect(await readPromise).to.equal("--Some contents\nMore contents\nYet more contents");
		});

		it("rejects if the line reader emits an error", async() => {
			const closeSpy = sinon.spy(lineReader, "close");
			const emitSpy = sinon.spy(lineReader, "emit");

			const readPromise = remover.read();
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
	});
});

