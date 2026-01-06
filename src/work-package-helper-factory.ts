import {TemplateCollection} from "./templating/template-collection.js";
import {TemplateHelperFunction} from "./templating/template-environment.js";
import {WorkPackageTemplateContext} from "./work-package-compiler.js";


export const workPackageHelperNames = ["paragraph", "figure", "table"] as const;

export type WorkPackageHelperName = typeof workPackageHelperNames[number];

export interface WorkPackageHelperTarget {
	id: string;
}

export type WorkPackageHelperFunction = TemplateHelperFunction<
	WorkPackageTemplateContext,
	[string]
>;

export class WorkPackageHelperFactory {
	templateCollection: TemplateCollection;

	constructor(templateCollection: TemplateCollection) {
		this.templateCollection = templateCollection;
	}

	static create(templateCollection: TemplateCollection): WorkPackageHelperFactory {
		return new WorkPackageHelperFactory(templateCollection);
	}

	static arrayName(helperName: WorkPackageHelperName): string {
		return `${helperName}s`;
	}

	static findHelperTarget(
		context: WorkPackageTemplateContext,
		helperName: WorkPackageHelperName,
		id: string,
	): WorkPackageHelperTarget | undefined {
		const arr = context[this.arrayName(helperName)] as WorkPackageHelperTarget[];
		return arr.find((target) => target.id === id);
	}

	createHelper(name: WorkPackageHelperName): WorkPackageHelperFunction {
		const helperTemplate = this.templateCollection.template(name);
		const missingTargetTemplate = this.templateCollection.template("missing");
		return (context: WorkPackageTemplateContext, id: string): string => {
			const target = WorkPackageHelperFactory.findHelperTarget(context, name, id);
			if (!target) return missingTargetTemplate({helperName: name, id});
			return helperTemplate(target);
		};
	}
}

