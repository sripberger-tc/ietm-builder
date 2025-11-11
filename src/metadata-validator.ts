import {AjvManager} from "./ajv-manager.js";
import {IetmJson, ietmJsonSchema} from "./json-schemas/ietm.js";
import {manualJsonSchema} from "./json-schemas/manual.js";
import {workPackageJsonSchema} from "./json-schemas/work-package.js";


export class MetadataValidator {
	ajvManager: AjvManager;

	constructor(ajvManager: AjvManager) {
		this.ajvManager = ajvManager;
	}

	static create(): MetadataValidator {
		return new MetadataValidator(AjvManager.create());
	}

	static compile(): MetadataValidator {
		return MetadataValidator.create().compileSchemas();
	}

	compileSchemas(): this {
		this.ajvManager.compile("ietm", ietmJsonSchema);
		this.ajvManager.compile("manual", manualJsonSchema);
		this.ajvManager.compile("workPackage", workPackageJsonSchema);
		return this;
	}

	validateIetm(data: any): IetmJson {
		return this.ajvManager.validate<IetmJson>("ietm", data);
	}
}
