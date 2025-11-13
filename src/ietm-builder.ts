/* eslint-disable no-await-in-loop */
import {mkdir, readdir, readFile, writeFile} from "node:fs/promises";
import {basename, resolve as resolvePath} from "node:path";

import handlebars from "handlebars";
import json5 from "json5";

import {IetmData, ManualData, WorkPackageData} from "./data-interfaces.js";


export class IetmBuilder {
	ietmDir: string;

	constructor(ietmDir: string) {
		this.ietmDir = ietmDir;
	}

	get srcDir(): string {
		return resolvePath(this.ietmDir, "src");
	}

	get outputDir(): string {
		return resolvePath(this.ietmDir, "build");
	}

	get manualsDir(): string {
		return resolvePath(this.srcDir, "manuals");
	}

	async build(): Promise<void> {
		const pageTemplatePath = resolvePath(this.srcDir, "page.hbs");
		const pageTemplateStr = await readFile(pageTemplatePath, "utf-8");
		const pageTemplate = handlebars.compile(pageTemplateStr);

		const figureTemplatePath = resolvePath(this.srcDir, "helper-templates/figure.hbs");
		const figureTemplateStr = await readFile(figureTemplatePath, "utf-8");
		const figureTemplate = handlebars.compile(figureTemplateStr);
		// eslint-disable-next-line func-names
		handlebars.registerHelper("figure", function(this: WorkPackageData, id: string) {
			const figure = this.figures?.find((f) => f.id === id);
			return figureTemplate(figure);
		});

		const ietmDataPath = resolvePath(this.srcDir, "ietm.json5");
		const ietmDataStr = await readFile(ietmDataPath, "utf-8");
		const ietmData: IetmData = json5.parse(ietmDataStr);

		const manualNames = await readdir(this.manualsDir);
		for (const manualName of manualNames) {
			const manualPath = resolvePath(this.manualsDir, manualName);
			const manualDataPath = resolvePath(manualPath, "manual.json5");
			const manualDataStr = await readFile(manualDataPath, "utf-8");
			const manualData: ManualData = json5.parse(manualDataStr);

			const workPackageNames = (await readdir(manualPath))
				.filter((n) => n.endsWith(".hbs"))
				.map((n) => basename(n, ".hbs"));

			for (const workPackageName of workPackageNames) {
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

				const manualOutPath = resolvePath(this.outputDir, manualName);
				await mkdir(manualOutPath, {recursive: true});
				const wpOutPath = resolvePath(manualOutPath, `${workPackageName}.html`);
				await writeFile(wpOutPath, pageHtml);
			}
		}
	}
}
