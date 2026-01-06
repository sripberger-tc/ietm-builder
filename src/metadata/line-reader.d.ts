import {EventEmitter} from "node:events";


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
