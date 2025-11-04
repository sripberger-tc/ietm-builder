import {readFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars from "handlebars";
import json5 from "json5";


interface IetmData {
	title: string;
	productCode: string;
	version: number;
	revision: string;
	date: string;
	manualGroups: ManualGroup[];
}

interface ManualGroup {
	title: string;
	hideContentsTitle?: boolean;
	manualNames: string[]
}

interface ManualData {
	label: string;
	title: string;
	update: boolean;
	workPackageNames: string[];
}

interface WorkPackageData {
	label: string;
	title: string;
	paragraphs: WorkPackageItem[] | undefined;
	tables: WorkPackageItem[] | undefined;
	figures: Figure[] | undefined;
}

interface WorkPackageItem {
	id: string;
	label: string;
	title: string;
}

interface Figure extends WorkPackageItem {
	sheets: string[];
}

describe("IETM Builder", () => {
	it("builds the sample ietm", async() => {
		const ietmPath = resolvePath(import.meta.dirname, "test-utils/sample-ietm");

		const pageTemplatePath = resolvePath(ietmPath, "page.hbs");
		const pageTemplateStr = await readFile(pageTemplatePath, "utf-8");
		const pageTemplate = handlebars.compile(pageTemplateStr);

		const figureTemplatePath = resolvePath(ietmPath, "helper-templates/figure.hbs");
		const figureTemplateStr = await readFile(figureTemplatePath, "utf-8");
		const figureTemplate = handlebars.compile(figureTemplateStr);
		// eslint-disable-next-line func-names
		handlebars.registerHelper("figure", function(this: WorkPackageData, id: string) {
			const figure = this.figures?.find((f) => f.id === id);
			return figureTemplate(figure);
		});

		const ietmDataPath = resolvePath(ietmPath, "ietm.json5");
		const ietmDataStr = await readFile(ietmDataPath, "utf-8");
		const ietmData: IetmData = json5.parse(ietmDataStr);

		const manualNames = ietmData.manualGroups.flatMap((g) => g.manualNames);
		for (const manualName of manualNames) {
			const manualPath = resolvePath(ietmPath, manualName);
			const manualDataPath = resolvePath(manualPath, "manual.json5");
			const manualDataStr = await readFile(manualDataPath, "utf-8");
			const manualData: ManualData = json5.parse(manualDataStr);

			for (const workPackageName of manualData.workPackageNames) {
				const workPackageDataPath = resolvePath(manualPath, `${workPackageName}.json5`);
				const workPackageDataStr = await readFile(workPackageDataPath, "utf-8");
				const workPackageData: WorkPackageData = json5.parse(workPackageDataStr);

				const workPackagePath = resolvePath(manualPath, `${workPackageName}.hbs`);
				const workPackageStr = await readFile(workPackagePath, "utf-8");
				const workPackageTemplate = handlebars.compile(workPackageStr);
				const workPackageContext = {
					ietm: ietmData,
					manual: manualData,
					...workPackageData,
				};
				const workPackageHtml = workPackageTemplate(workPackageContext);

				console.log(pageTemplate({
					...workPackageContext,
					content: workPackageHtml,
				}));
			}
		}
	});
});
