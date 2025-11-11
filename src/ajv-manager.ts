import {Schema, ValidateFunction} from "ajv";
import VError from "verror"; // eslint-disable-line @typescript-eslint/naming-convention

import {Ajv} from "./ajv-wrapper.js";


export class AjvManager {
	ajv: Ajv;
	private _validators: Record<string, ValidateFunction> = {};

	constructor(ajv: Ajv) {
		this.ajv = ajv;
	}

	static create(): AjvManager {
		return new AjvManager(new Ajv({useDefaults: true, allErrors: true}));
	}

	compile(name: string, schema: Schema): void {
		if (this._validators[name]) throw new Error(`Duplicate schema name '${name}'`);
		this._validators[name] = this.ajv.compile(schema);
	}

	validator<T = unknown>(name: string): ValidateFunction<T> {
		const result = this._validators[name];
		if (!result) throw new Error(`Unknown schema name '${name}'`);
		return result as ValidateFunction<T>;
	}

	validate<T = unknown>(schemaName: string, data: any): T {
		const validate = this.validator<T>(schemaName);
		if (validate(data)) return data;
		throw new VError({
			name: "invalid_data",
			info: {ajvErrors: validate.errors},
		}, "Invalid data");
	}
}
