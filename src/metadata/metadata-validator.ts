import {ValidateFunction, Ajv as RealAjv} from "ajv";
import {JSONSchema} from "json-schema-to-ts";
import VError from "verror";


let Ajv = RealAjv;

export class MetadataValidator<T = unknown> {
	schema: JSONSchema;
	private _compiledSchema?: ValidateFunction<T>;

	constructor(schema: JSONSchema) {
		this.schema = schema;
	}

	validate(data: any): T {
		const ajvValidate = this.getCompiledSchema();
		if (ajvValidate(data)) return data;
		throw new VError({
			name: "invalid_metadata",
			info: {ajvErrors: ajvValidate.errors},
		}, "Invalid metadata");
	}

	private getCompiledSchema(): ValidateFunction<T> {
		return this._compiledSchema || this.compileSchema();
	}

	private compileSchema(): ValidateFunction<T> {
		const ajv = new Ajv({useDefaults: true, allErrors: true});
		this._compiledSchema = ajv.compile<T>(this.schema);
		return this._compiledSchema;
	};
}

export const ajvWrapper = {
	get Ajv() {
		return Ajv;
	},
	set Ajv(value) {
		Ajv = value;
	},
};
