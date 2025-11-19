import {mkdir, readFile, writeFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";
import json5 from "json5";

import {WorkPackageJson} from "./json-schemas/work-package.js";
import {ManualBuilder} from "./manual-builder.js";
import {TemplateManager} from "./template-manager.js";


export class WorkPackageBuilder {
	manualBuilder: ManualBuilder;
	workPackageName: string;

	constructor(manualBuilder: ManualBuilder, workPackageName: string) {
		this.manualBuilder = manualBuilder;
		this.workPackageName = workPackageName;
	}

	get srcDir(): string {
		return this.manualBuilder.srcDir;
	}

	get outputDir(): string {
		return this.manualBuilder.outputDir;
	}

	get outputFile(): string {
		return resolvePath(this.outputDir, `${this.workPackageName}.html`);
	}

	get templateManager(): TemplateManager {
		return this.manualBuilder.templateManager;
	}

	async getJson(): Promise<WorkPackageJson> {
		const file = resolvePath(this.srcDir, `${this.workPackageName}.json5`);
		return json5.parse(await readFile(file, "utf-8"));
	}

	async getTemplate(): Promise<TemplateDelegate> {
		const hbs = handlebars.create();
		const figureTemplate = await this.templateManager.getFigureTemplate();
		// eslint-disable-next-line func-names
		hbs.registerHelper("figure", function(this: WorkPackageJson, id: string) {
			const figure = this.figures?.find((f) => f.id === id);
			return figureTemplate(figure);
		});

		const file = resolvePath(this.srcDir, `${this.workPackageName}.hbs`);
		return hbs.compile(await readFile(file, "utf-8"));
	}

	async writeOutput(html: string): Promise<void> {
		await mkdir(this.outputDir, {recursive: true});
		await writeFile(this.outputFile, html);
	}

	async build(): Promise<void> {
		const workPackageJson = await this.getJson();
		const workPackageTemplate = await this.getTemplate();
		const pageTemplate = await this.templateManager.getPageTemplate();

		const pageHtml = pageTemplate({
			title: workPackageJson.title,
			content: workPackageTemplate({
				ietm: this.manualBuilder.ietmBuilder.ietmJson,
				manual: this.manualBuilder.manualJson,
				...workPackageJson,
			}),
		});

		await this.writeOutput(pageHtml);
	}
}
