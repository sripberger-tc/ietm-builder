/* eslint-disable no-await-in-loop */
import {mkdir, readdir, readFile, writeFile} from "node:fs/promises";
import {basename, resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";
import json5 from "json5";

import {IetmJson} from "./json-schemas/ietm.js";
import {ManualJson} from "./json-schemas/manual.js";
import {WorkPackageJson} from "./json-schemas/work-package.js";


export class IetmBuilder {
	ietmDir: string;
	pageTemplate?: HandlebarsTemplateDelegate;
	figureTemplate?: HandlebarsTemplateDelegate;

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

	manualDir(manualName: string): string {
		return resolvePath(this.manualsDir, manualName);
	}

	manualOutputDir(manualName: string): string {
		return resolvePath(this.outputDir, manualName);
	}

	workPackageOutputFile(manualName: string, workPackageName: string): string {
		return resolvePath(this.manualOutputDir(manualName), `${workPackageName}.html`);
	}

	async compileTemplate(file: string): Promise<HandlebarsTemplateDelegate> {
		const templateStr = await readFile(resolvePath(this.srcDir, file), "utf-8");
		return handlebars.compile(templateStr);
	}

	async compileSharedTemplates(): Promise<void> {
		this.pageTemplate = await this.compileTemplate("page.hbs");
		this.figureTemplate = await this.compileTemplate("helper-templates/figure.hbs");
	}

	async getIetmJson(): Promise<IetmJson> {
		const file = resolvePath(this.srcDir, "ietm.json5");
		const json = await readFile(file, "utf-8");
		return json5.parse(json);
	}

	async getManualNames(): Promise<string[]> {
		return readdir(this.manualsDir);
	}

	async getManualJson(manualName: string): Promise<ManualJson> {
		const file = resolvePath(this.manualDir(manualName), "manual.json5");
		return json5.parse(await readFile(file, "utf-8"));
	}

	async getWorkPackageNames(manualName: string): Promise<string[]> {
		const filenames = await readdir(resolvePath(this.manualsDir, manualName));
		return filenames
			.filter((n) => n.endsWith(".hbs"))
			.map((n) => basename(n, ".hbs"));
	}

	async getWorkPackageJson(
		manualName: string,
		workPackageName: string,
	): Promise<WorkPackageJson> {
		const file = resolvePath(this.manualDir(manualName), `${workPackageName}.json5`);
		return json5.parse(await readFile(file, "utf-8"));
	}

	async getWorkPackageTemplate(
		manualName: string,
		workPackageName: string,
	): Promise<TemplateDelegate> {
		const file = resolvePath(this.manualDir(manualName), `${workPackageName}.hbs`);
		return handlebars.compile(await readFile(file, "utf-8"));
	}

	async writeWorkPackageHtml(
		manualName: string,
		workPackageName: string,
		html: string,
	): Promise<void> {
		await mkdir(this.manualOutputDir(manualName), {recursive: true});
		await writeFile(this.workPackageOutputFile(manualName, workPackageName), html);
	}

	async build(): Promise<void> {
		await this.compileSharedTemplates();

		const self = this; // eslint-disable-line @typescript-eslint/no-this-alias
		// eslint-disable-next-line func-names
		handlebars.registerHelper("figure", function(this: WorkPackageJson, id: string) {
			const figure = this.figures?.find((f) => f.id === id);
			return self.figureTemplate!(figure);
		});

		const ietmJson = await this.getIetmJson();
		const manualNames = await this.getManualNames();

		for (const manualName of manualNames) {
			const manualJson: ManualJson = await this.getManualJson(manualName);
			const workPackageNames = await this.getWorkPackageNames(manualName);

			for (const workPackageName of workPackageNames) {
				const workPackageJson = await this.getWorkPackageJson(manualName, workPackageName);
				const workPackageTemplate = await this.getWorkPackageTemplate(
					manualName,
					workPackageName,
				);

				const pageHtml = this.pageTemplate!({
					title: workPackageJson.title,
					content: workPackageTemplate({
						ietm: ietmJson,
						manual: manualJson,
						...workPackageJson,
					}),
				});

				await this.writeWorkPackageHtml(manualName, workPackageName, pageHtml);
			}
		}
	}
}
