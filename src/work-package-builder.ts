import {mkdir, readFile, writeFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";
import json5 from "json5";

import {WorkPackageJson} from "./json-schemas/work-package.js";
import {ManualBuilder} from "./manual-builder.js";


export class WorkPackageBuilder {
	manualBuilder: ManualBuilder;
	workPackageName: string;

	constructor(manualBuilder: ManualBuilder, workPackageName: string) {
		this.manualBuilder = manualBuilder;
		this.workPackageName = workPackageName;
	}

	get outputFile(): string {
		return resolvePath(this.manualBuilder.outputDir, `${this.workPackageName}.html`);
	}

	async getWorkPackageJson(): Promise<WorkPackageJson> {
		const file = resolvePath(this.manualBuilder.manualDir, `${this.workPackageName}.json5`);
		return json5.parse(await readFile(file, "utf-8"));
	}

	async getWorkPackageTemplate(): Promise<TemplateDelegate> {
		const file = resolvePath(this.manualBuilder.manualDir, `${this.workPackageName}.hbs`);
		return handlebars.compile(await readFile(file, "utf-8"));
	}

	async writeWorkPackageHtml(html: string): Promise<void> {
		await mkdir(this.manualBuilder.outputDir, {recursive: true});
		await writeFile(this.outputFile, html);
	}

	async build(): Promise<void> {
		const workPackageJson = await this.getWorkPackageJson();
		const workPackageTemplate = await this.getWorkPackageTemplate();

		const pageHtml = this.manualBuilder.ietmBuilder.pageTemplate!({
			title: workPackageJson.title,
			content: workPackageTemplate({
				ietm: this.manualBuilder.ietmBuilder.ietmJson,
				manual: this.manualBuilder.manualJson,
				...workPackageJson,
			}),
		});

		await this.writeWorkPackageHtml(pageHtml);
	}
}
