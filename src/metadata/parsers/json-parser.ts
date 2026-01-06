import {Parser} from "../metadata-parser.js";


export class JsonParser implements Parser {
	parse(str: string): unknown {
		return JSON.parse(str);
	}
}
