import {createReadStream} from "node:fs";
import {readFile} from "node:fs/promises";
import {extname} from "node:path";
import readLine from "node:readline";

import {MetadataParser} from "./metadata-parser.js";


export class RawMetadata {
	format: string;
	contents: string;

	constructor(format: string, contents: string) {
		this.format = format;
		this.contents = contents;
	}

	static async fromFile(file: string): Promise<RawMetadata | undefined> {
		const contents = await tryReadFile(file);
		if (!contents) return undefined;
		const format = extname(file).slice(1).toLowerCase() || "json";
		return new RawMetadata(format, contents);
	}

	static async fromFrontMatter(file: string): Promise<RawMetadata | undefined> {
		// TODO: Make this less confusing and find better ways to test it.
		// Especially make sure we're handling situations where "line" events are recieved after
		// close, which are mentioned in the Readline module docs. Current tests don't cover these
		// as I'm not sure how to make them happen consistently. Probably will want to stub the
		// line reader interface.
		return new Promise<RawMetadata | undefined>((resolve, reject) => {
			const frontMatterLines: string[] = [];
			let format: string | undefined;
			let firstLineReceived = false;
			let endRecieved = false;
			let noFrontMatter = false;
			let error: any;

			const lineReader = readLine.createInterface({
				input: createReadStream(file),
				crlfDelay: Infinity,
			});

			lineReader.on("line", (line) => {
				if (!firstLineReceived) {
					firstLineReceived = true;
					if (line.startsWith("---")) {
						format = line.slice(3).trim();
					} else {
						noFrontMatter = true;
						lineReader.close();
					}
				} else if (line.startsWith("---")) {
					endRecieved = true;
					lineReader.close();
				} else if (!endRecieved) {
					frontMatterLines.push(line);
				}
			});

			lineReader.once("error", (err) => {
				error = err; // eslint-disable-line @typescript-eslint/no-unsafe-assignment
				lineReader.close();
			});

			lineReader.on("close", () => {
				if (error) {
					// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
					if (error.code === "ENOENT") {
						resolve(undefined);
					} else {
						// eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
						reject(error);
					}
				} else if (noFrontMatter) {
					resolve(undefined);
				} else {
					resolve(new RawMetadata(format || "json", frontMatterLines.join("\n")));
				}
			});
		});
	}

	parse(): any {
		return MetadataParser.forFormat(this.format).parse(this.contents);
	}
}

async function tryReadFile(file: string): Promise<string | undefined> {
	try {
		return await readFile(file, "utf-8");
	} catch (err) {
		// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
		if (err.code === "ENOENT") return undefined;
		throw err;
	}
}
