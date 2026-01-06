import json5 from "json5";

import {Parser} from "../metadata-parser.js";


export class Json5Parser implements Parser {
	parse(str: string): unknown {
		return json5.parse(str);
	}
}
