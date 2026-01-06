import {IetmMetadata} from "./metadata/validators/ietm.js";
import {ManualMetadata} from "./metadata/validators/manual.js";
import {WorkPackageMetadata} from "./metadata/validators/work-package.js";
import {TemplateCollection} from "./templating/template-collection.js";
import {TemplateEnvironment, TemplateFunction} from "./templating/template-environment.js";
import {WorkPackageHelperFactory, workPackageHelperNames} from "./work-package-helper-factory.js";


export interface WorkPackageTemplateContext extends WorkPackageMetadata {
	manual: ManualMetadata;
	ietm: IetmMetadata;
}

export class WorkPackageCompiler {
	templateEnvironment: TemplateEnvironment<WorkPackageTemplateContext>;

	constructor(templateEnvironment: TemplateEnvironment<WorkPackageTemplateContext>) {
		this.templateEnvironment = templateEnvironment;
	}

	static create(): WorkPackageCompiler {
		return new WorkPackageCompiler(TemplateEnvironment.create());
	}

	static createWithHelpers(helperTemplates: TemplateCollection): WorkPackageCompiler {
		return WorkPackageCompiler.create().registerHelpers(helperTemplates);
	}

	registerHelpers(helperTemplates: TemplateCollection): this {
		const factory = WorkPackageHelperFactory.create(helperTemplates);
		for (const name of workPackageHelperNames) {
			this.templateEnvironment.registerHelper(name, factory.createHelper(name));
		}
		return this;
	}

	compile(str: string): TemplateFunction<WorkPackageTemplateContext> {
		return this.templateEnvironment.compile(str);
	}
}
