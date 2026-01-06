import {extname} from "node:path";

import {FileOps} from "../file-ops.js";

import {FrontMatterReader} from "./front-matter-reader.js";
import {MetadataParser} from "./metadata-parser.js";


export class RawMetadata {
	format: string;
	contents: string;

	constructor(format: string, contents: string) {
		this.format = format;
		this.contents = contents;
	}

	static async parseFile(file: string): Promise<any> {
		return (await this.fromFile(file))?.parse();
	}

	static async parseFrontMatter(file: string): Promise<any> {
		return (await this.fromFrontMatter(file))?.parse();
	}

	static async fromFile(file: string): Promise<RawMetadata | undefined> {
		const contents = await FileOps.tryRead(file);
		if (!contents) return undefined;
		const format = extname(file).slice(1).toLowerCase() || "json";
		return new RawMetadata(format, contents);
	}

	static async fromFrontMatter(file: string): Promise<RawMetadata | undefined> {
		return FrontMatterReader.forFile(file).read();
	}

	parse(): any {
		return MetadataParser.forFormat(this.format).parse(this.contents);
	}
}
