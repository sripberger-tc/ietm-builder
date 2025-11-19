import {mkdir, readdir, writeFile} from "fs/promises";
import {readFile} from "node:fs/promises";
import {resolve as resolvePath, basename} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";
import json5 from "json5";

import {IetmBuilder} from "./ietm-builder.js";
import {ManualJson} from "./json-schemas/manual.js";
import {WorkPackageJson} from "./json-schemas/work-package.js";



export class ManualBuilder {
	ietmBuilder: IetmBuilder;
	manualName: string;

	constructor(ietmBuilder: IetmBuilder, manualName: string) {
		this.ietmBuilder = ietmBuilder;
		this.manualName = manualName;
	}

	get manualDir(): string {
		return resolvePath(this.ietmBuilder.manualsDir, this.manualName);
	}

	get outputDir(): string {
		return resolvePath(this.ietmBuilder.outputDir, this.manualName);
	}

	workPackageOutputFile(workPackageName: string): string {
		return resolvePath(this.outputDir, `${workPackageName}.html`);
	}

	async getManualJson(): Promise<ManualJson> {
		const file = resolvePath(this.manualDir, "manual.json5");
		return json5.parse(await readFile(file, "utf-8"));
	}

	async getWorkPackageNames(): Promise<string[]> {
		const filenames = await readdir(this.manualDir);
		return filenames
			.filter((n) => n.endsWith(".hbs"))
			.map((n) => basename(n, ".hbs"));
	}

	async getWorkPackageJson(workPackageName: string): Promise<WorkPackageJson> {
		const file = resolvePath(this.manualDir, `${workPackageName}.json5`);
		return json5.parse(await readFile(file, "utf-8"));
	}

	async getWorkPackageTemplate(workPackageName: string): Promise<TemplateDelegate> {
		const file = resolvePath(this.manualDir, `${workPackageName}.hbs`);
		return handlebars.compile(await readFile(file, "utf-8"));
	}

	async writeWorkPackageHtml(
		workPackageName: string,
		html: string,
	): Promise<void> {
		await mkdir(this.outputDir, {recursive: true});
		await writeFile(this.workPackageOutputFile(workPackageName), html);
	}

	async build(): Promise<void> {
		const manualJson: ManualJson = await this.getManualJson();
		const workPackageNames = await this.getWorkPackageNames();

		for (const workPackageName of workPackageNames) {
			const workPackageJson = await this.getWorkPackageJson(workPackageName);
			const workPackageTemplate = await this.getWorkPackageTemplate(workPackageName);

			const pageHtml = this.ietmBuilder.pageTemplate!({
				title: workPackageJson.title,
				content: workPackageTemplate({
					ietm: this.ietmBuilder.ietmJson,
					manual: manualJson,
					...workPackageJson,
				}),
			});

			await this.writeWorkPackageHtml(workPackageName, pageHtml);
		}
	}
}
