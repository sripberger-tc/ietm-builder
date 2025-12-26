import yaml from "yaml";

import {Parser} from "../metadata-parser.js";


export class YamlParser implements Parser {
	parse(str: string): unknown {
		return yaml.parse(str);
	}
}
