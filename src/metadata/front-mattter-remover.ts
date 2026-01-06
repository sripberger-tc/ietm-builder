import {FileOps} from "../file-ops.js";

import {LineReaderError, LineReader} from "./line-reader.js";


type FrontMatterRemoverState = "ready" | "skipping" | "reading";

export class FrontMatterRemover {
	lineReader: LineReader;

	private _state: FrontMatterRemoverState = "ready";
	private _lines: string[] = [];
	private _error?: LineReaderError;

	constructor(lineReader: LineReader) {
		this.lineReader = lineReader;
	}

	private get contents(): string {
		return this._lines.join("\n");
	}

	static forFile(file: string): FrontMatterRemover {
		return new FrontMatterRemover(FileOps.createLineReader(file) as unknown as LineReader);
	}

	async read(): Promise<string> {
		return new Promise((resolve, reject) => {
			this.lineReader.on("line", (line) => this.handleLine(line));
			this.lineReader.on("error", (err) => this.handleError(err));
			this.lineReader.on("close", () => {
				if (this._error) {
					reject(this._error);
				} else {
					resolve(this.contents);
				}
			});
		});
	}

	private handleLine(line: string): void {
		if (this._state === "ready") {
			this.handleFirstLine(line);
		} else if (this._state === "skipping") {
			this.handleFrontMatterLine(line);
		} else {
			this._lines.push(line);
		}
	}

	private handleFirstLine(line: string): void {
		if (line.startsWith("---")) {
			this._state = "skipping";
		} else {
			this._state = "reading";
			this._lines.push(line);
		}
	}

	private handleFrontMatterLine(line: string): void {
		if (line.startsWith("---")) this._state = "reading";
	}

	private handleError(err: LineReaderError): void {
		this._error = err;
		this.lineReader.close();
	}
}
