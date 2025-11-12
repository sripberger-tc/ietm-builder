import {JSONSchema} from "json-schema-to-ts";

import {NewMetadataValidator} from "./new-metadata-validator.js";


export class MetadataLoader<T = unknown> {
	validator: NewMetadataValidator<T>;

	constructor(schema: JSONSchema) {
		this.validator = new NewMetadataValidator(schema);
	}
}
