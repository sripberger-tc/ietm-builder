import VError from "verror"; // eslint-disable-line @typescript-eslint/naming-convention

import {JsonParser} from "./parsers/json-parser.js";
import {Json5Parser} from "./parsers/json5-parser.js";
import {YamlParser} from "./parsers/yaml-parser.js";


export interface Parser {
	parse(str: string): unknown;
}

export class MetadataParser {
	parser: Parser;

	constructor(parser: Parser) {
		this.parser = parser;
	}

	static forFormat(format: string): MetadataParser {
		let parser: Parser;
		switch (format) {
			case "json":
				parser = new JsonParser();
				break;
			case "json5":
				parser = new Json5Parser();
				break;
			case "yaml":
				parser = new YamlParser();
				break;
			default:
				throw new VError({
					name: "unknown_metadata_format",
				}, `Unknown metadata format '${format}'`);
		}
		return new MetadataParser(parser);
	}

	parse(str: string): unknown {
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
