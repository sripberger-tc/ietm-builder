import {AjvManager} from "./ajv-manager.js";
import {IetmJson, ietmJsonSchema} from "./json-schemas/ietm.js";
import {ManualJson, manualJsonSchema} from "./json-schemas/manual.js";
import {WorkPackageJson, workPackageJsonSchema} from "./json-schemas/work-package.js";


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
		return this.ajvManager.validate("ietm", data);
	}

	validateManual(data: any): ManualJson {
		return this.ajvManager.validate("manual", data);
	}

	validateWorkPackage(data: any): WorkPackageJson {
		return this.ajvManager.validate("workPackage", data);
	}
}
