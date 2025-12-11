import {extname} from "path";

import {FileOps} from "./file-ops.js";
import {MetadataParser} from "./metadata-parser.js";

// TODO: This Regex is too complex and should be replaced, see TODO in ::fromFrontMatter below.
const frontMatterPattern = /^---([^\r\n]*?)[ \t]*\r?\n(.*?)\r?\n---[ \t]*\r?\n/s;

export class RawMetadata {
	format: string;
	contents: string;

	constructor(format: string, contents: string) {
		this.format = format;
		this.contents = contents;
	}

	static async fromFile(file: string): Promise<RawMetadata | undefined> {
		const contents = await FileOps.tryRead(file);
		if (!contents) return undefined;
		const format = extname(file).slice(1).toLowerCase() || "json";
		return new RawMetadata(format, contents);
	}

	static async fromFrontMatter(file: string): Promise<RawMetadata | undefined> {
		// TODO: This implementation sucks and should be replaced by reading files line by line.
		// This would allow us to stop reading once we have found the end delimiter, which would
		// help performance. It would also probably simplify regexes used for matching.
		// See https://nodejs.org/docs/latest-v22.x/api/readline.html#readline to proceed.
		const fileContents = await FileOps.tryRead(file);
		if (!fileContents) return undefined;

		const match = frontMatterPattern.exec(fileContents);
		if (!match) return undefined;

		return new RawMetadata((match[1] || "json"), match[2]);
	}

	parse(): any {
		return MetadataParser.forFormat(this.format).parse(this.contents);
	}
}
