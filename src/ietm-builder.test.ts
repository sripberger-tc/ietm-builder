/* eslint-disable no-await-in-loop */
import {mkdir, readFile, rm, writeFile} from "node:fs/promises";
import {dirname, resolve as resolvePath} from "node:path";

import {findUp} from "find-up";
import handlebars from "handlebars";
import json5 from "json5";

import {IetmData, ManualData, WorkPackageData} from "./data-interfaces.js";


describe("IETM Builder", () => {
	it("builds the sample ietm", async() => {
		const packagePath = await findUp("package.json", {cwd: import.meta.dirname});
		if (!packagePath) throw new Error("could not find project root: package.json not found");
		const rootPath = dirname(packagePath);

		const ietmPath = resolvePath(rootPath, "sample-ietm");
		const srcPath = resolvePath(ietmPath, "src");
		const outputPath = resolvePath(ietmPath, "build");
		await rm(outputPath, {recursive: true, force: true});

		const pageTemplatePath = resolvePath(srcPath, "page.hbs");
		const pageTemplateStr = await readFile(pageTemplatePath, "utf-8");
		const pageTemplate = handlebars.compile(pageTemplateStr);

		const figureTemplatePath = resolvePath(srcPath, "helper-templates/figure.hbs");
		const figureTemplateStr = await readFile(figureTemplatePath, "utf-8");
		const figureTemplate = handlebars.compile(figureTemplateStr);
		// eslint-disable-next-line func-names
		handlebars.registerHelper("figure", function(this: WorkPackageData, id: string) {
			const figure = this.figures?.find((f) => f.id === id);
			return figureTemplate(figure);
		});

		const ietmDataPath = resolvePath(srcPath, "ietm.json5");
		const ietmDataStr = await readFile(ietmDataPath, "utf-8");
		const ietmData: IetmData = json5.parse(ietmDataStr);

		const manualNames = ietmData.manualGroups.flatMap((g) => g.manualNames);
		for (const manualName of manualNames) {
			const manualPath = resolvePath(srcPath, "manuals", manualName);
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

				const pageHtml = pageTemplate({
					...workPackageContext,
					content: workPackageHtml,
				});

				const manualOutPath = resolvePath(outputPath, manualName);
				await mkdir(manualOutPath, {recursive: true});
				const wpOutPath = resolvePath(manualOutPath, `${workPackageName}.html`);
				await writeFile(wpOutPath, pageHtml);
			}
		}
	});
});
