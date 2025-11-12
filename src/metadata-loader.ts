import {JSONSchema} from "json-schema-to-ts";

import {MetadataValidator} from "./metadata-validator.js";


export class MetadataLoader<T = unknown> {
	validator: MetadataValidator<T>;

	constructor(schema: JSONSchema) {
		this.validator = new MetadataValidator(schema);
	}
}
