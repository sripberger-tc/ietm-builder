import {readFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import Handlebars from "handlebars";
import JSON5 from "json5";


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

		const figurePartialPath = resolvePath(ietmPath, "helper-templates/figure.hbs");
		const figurePartialStr = await readFile(figurePartialPath, "utf-8");
		const WpHandlebars = Handlebars.create();
		const figureTemplate = WpHandlebars.compile(figurePartialStr);
		WpHandlebars.registerHelper("figure", function(this: WorkPackageData, id: string) {
			const figure = this.figures?.find(f => f.id === id);
			return figureTemplate(figure);
		});

		const ietmDataPath = resolvePath(ietmPath, "ietm.json5");
		const ietmDataStr = await readFile(ietmDataPath, "utf-8");
		const ietmData = JSON5.parse(ietmDataStr) as IetmData;

		const manualNames = ietmData.manualGroups.flatMap(g => g.manualNames);
		for (const manualName of manualNames) {
			const manualPath = resolvePath(ietmPath, manualName);
			const manualDataPath = resolvePath(manualPath, "manual.json5");
			const manualDataStr = await readFile(manualDataPath, "utf-8");
			const manualData = JSON5.parse(manualDataStr) as ManualData;

			for (const workPackageName of manualData.workPackageNames) {
				const workPackageDataPath = resolvePath(manualPath, `${workPackageName}.json5`);
				const workPackageDataStr = await readFile(workPackageDataPath, "utf-8");
				const workPackageData = JSON5.parse(workPackageDataStr) as WorkPackageData;

				const workPackagePath = resolvePath(manualPath, `${workPackageName}.hbs`);
				const workPackageStr = await readFile(workPackagePath, "utf-8");
				const workPackageTemplate = WpHandlebars.compile(workPackageStr);
				const workPackageHtml = workPackageTemplate({
					ietm: ietmData,
					manual: manualData,
					...workPackageData
				});

				console.log(workPackageHtml);
			}
		}
	});
});
