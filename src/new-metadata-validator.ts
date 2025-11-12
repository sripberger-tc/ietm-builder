import {ValidateFunction, Ajv as RealAjv} from "ajv";
import {JSONSchema} from "json-schema-to-ts";
import VError from "verror"; // eslint-disable-line @typescript-eslint/naming-convention


let Ajv = RealAjv; // eslint-disable-line @typescript-eslint/naming-convention

export class NewMetadataValidator<T = unknown> {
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
	// eslint-disable-next-line @typescript-eslint/naming-convention
	get Ajv() {
		return Ajv;
	},
	// eslint-disable-next-line @typescript-eslint/naming-convention
	set Ajv(value) {
		Ajv = value;
	},
};
