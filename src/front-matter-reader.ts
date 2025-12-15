import {EventEmitter} from "node:events";

import {FileOps} from "./file-ops.js";
import {RawMetadata} from "./raw-metadata.js";


export interface LineReaderError extends Error {
	code?: string;
}

export interface LineReaderEvents {
	line: [string],
	error: [LineReaderError],
	close: [],
}

export interface LineReader extends EventEmitter<LineReaderEvents> {
	close(): void;
}

type FrontMatterReaderState = "ready" | "reading" | "done" | "aborted";

export class FrontMatterReader {
	lineReader: LineReader;

	private _state: FrontMatterReaderState = "ready";
	private _lines: string[] = [];
	private _format?: string;
	private _error?: LineReaderError;

	constructor(lineReader: LineReader) {
		this.lineReader = lineReader;
	}

	private get format(): string {
		return this._format || "json";
	}

	private get contents(): string {
		return this._lines.join("\n");
	}

	static forFile(file: string): FrontMatterReader {
		return new FrontMatterReader(FileOps.createLineReader(file) as unknown as LineReader);
	}

	async read(): Promise<RawMetadata | undefined> {
		return new Promise((resolve, reject) => {
			this.lineReader.on("line", (line) => this.handleLine(line));
			this.lineReader.on("error", (err) => this.handleError(err));
			this.lineReader.on("close", () => {
				if (this._state === "done") {
					resolve(new RawMetadata(this.format, this.contents));
				} else if (this._error) {
					reject(this._error);
				} else {
					resolve(undefined);
				}
			});
		});
	}

	private handleLine(line: string): void {
		switch (this._state) {
			case "ready":
				this.handleFirstLine(line);
				break;
			case "reading":
				this.handleFrontMatterLine(line);
				break;
			default:
				break;
		}
	}

	private handleFirstLine(line: string): void {
		if (line.startsWith("---")) {
			this._format = line.slice(3).trim().toLowerCase();
			this._state = "reading";
		} else {
			this.abort();
		}
	}

	private handleFrontMatterLine(line: string): void {
		if (line.startsWith("---")) {
			this._state = "done";
			this.lineReader.close();
		} else {
			this._lines.push(line);
		}
	}

	private handleError(err: LineReaderError): void {
		if (err.code !== "ENOENT") this._error = err;
		this.abort();
	}

	private abort(): void {
		this._state = "aborted";
		this.lineReader.close();
	}
}
