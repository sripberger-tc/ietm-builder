import VError from "verror"; // eslint-disable-line @typescript-eslint/naming-convention

import {JsonParser} from "./parsers/json-parser.js";
import {Json5Parser} from "./parsers/json5-parser.js";


export type MetadataFormat = "json" | "json5";

export interface Parser {
	parse(str: string): any;
}

export class MetadataParser {
	parser: Parser;

	constructor(parser: Parser) {
		this.parser = parser;
	}

	static forFormat(format: MetadataFormat): MetadataParser {
		let parser: Parser;
		switch (format) {
			case "json":
				parser = new JsonParser();
				break;
			case "json5":
				parser = new Json5Parser();
				break;
		}
		return new MetadataParser(parser);
	}

	parse(str: string): any {
		try {
			return this.parser.parse(str);
		} catch (err) {
			throw new VError({
				name: "metadata_parsing_failed",
				cause: err as Error,
			}, "Failed to parse metadata");
		}
	}
}
