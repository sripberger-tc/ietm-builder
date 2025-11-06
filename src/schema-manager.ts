import {Schema, ValidateFunction} from "ajv";

import {Ajv} from "./ajv-wrapper.js";


export class SchemaManager {
	private static _shared?: SchemaManager;

	ajv: Ajv;
	private _validators: Record<string, ValidateFunction> = {};

	constructor(ajv: Ajv) {
		this.ajv = ajv;
	}

	static create(): SchemaManager {
		return new SchemaManager(new Ajv({useDefaults: true, allErrors: true}));
	}

	static shared(): SchemaManager {
		if (!this._shared) this._shared = SchemaManager.create();
		return this._shared;
	}

	static reset(): void {
		this._shared = undefined;
	}

	compile(name: string, schema: Schema): void {
		if (this._validators[name]) throw new Error(`Duplicate schema name '${name}'`);
		this._validators[name] = this.ajv.compile(schema);
	}

	validator(name: string): ValidateFunction {
		const result = this._validators[name];
		if (!result) throw new Error(`Unknown schema name '${name}'`);
		return result;
	}
}
