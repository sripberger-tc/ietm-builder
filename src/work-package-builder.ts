import {mkdir, readFile, writeFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";
import json5 from "json5";
import rehypeFormat from "rehype-format";
import rehypeParse from "rehype-parse";
import rehypeStringify from "rehype-stringify";
import {unified} from "unified";

import {IetmJson} from "./json-schemas/ietm.js";
import {ManualJson} from "./json-schemas/manual.js";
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

	async getMetadata(): Promise<WorkPackageJson> {
		const file = resolvePath(this.srcDir, `${this.workPackageName}.json5`);
		return json5.parse(await readFile(file, "utf-8"));
	}

	async getManualMetadata(): Promise<ManualJson> {
		return this.manualBuilder.getMetadata();
	}

	async getIetmMetadata(): Promise<IetmJson> {
		return this.manualBuilder.getIetmMetadata();
	}

	async build(): Promise<void> {
		const workPackageJson = await this.getMetadata();
		const workPackageTemplate = await this.getTemplate();
		const pageTemplate = await this.templateManager.getPageTemplate();

		const pageHtml = pageTemplate({
			title: workPackageJson.title,
			content: workPackageTemplate({
				ietm: await this.getIetmMetadata(),
				manual: await this.getManualMetadata(),
				...workPackageJson,
			}),
		});

		const formattedHtml = await unified()
			.use(rehypeParse)
			.use(rehypeFormat, {indent: "\t"})
			.use(rehypeStringify)
			.process(pageHtml);

		await this.writeOutput(formattedHtml.toString());
	}

	private async getTemplate(): Promise<TemplateDelegate> {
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

	private async writeOutput(html: string): Promise<void> {
		await mkdir(this.outputDir, {recursive: true});
		await writeFile(this.outputFile, html);
	}
}
