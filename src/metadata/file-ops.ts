import {EventEmitter} from "node:events";
import {createReadStream} from "node:fs";
import {readFile} from "node:fs/promises";
import readLine from "node:readline";
import {Readable} from "node:stream";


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

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export abstract class FileOps {
	static async read(file: string): Promise<string> {
		return readFile(file, "utf-8");
	}

	static async tryRead(file: string): Promise<string | undefined> {
		try {
			return await this.read(file);
		} catch (err) {
			// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
			if (err.code === "ENOENT") return undefined;
			throw err;
		}
	}

	static createReadStream(file: string): Readable {
		return createReadStream(file);
	}

	static createLineReader(file: string): LineReader {
		return readLine.createInterface({
			input: this.createReadStream(file),
			crlfDelay: Infinity,
		}) as unknown as LineReader;
	}
}
