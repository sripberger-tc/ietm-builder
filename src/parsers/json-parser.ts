import {Parser} from "../metadata-parser.js";


export class JsonParser implements Parser {
	parse(str: string): any {
		return JSON.parse(str);
	}
}
