import {readFile} from "node:fs/promises";

import {JSONSchema} from "json-schema-to-ts";
import json5 from "json5";

import {MetadataValidator} from "./metadata-validator.js";


export class MetadataReader<T> {
	validator: MetadataValidator<T>;

	constructor(schema: JSONSchema) {
		this.validator = new MetadataValidator(schema);
	}

	async read(file: string): Promise<T> {
		const fileContents = await readFile(file, "utf-8");
		return this.validator.validate(json5.parse(fileContents));
	}
}
