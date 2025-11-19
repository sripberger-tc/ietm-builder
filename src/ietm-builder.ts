
import {readdir, readFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";
import json5 from "json5";

import {IetmJson} from "./json-schemas/ietm.js";
import {WorkPackageJson} from "./json-schemas/work-package.js";
import {ManualBuilder} from "./manual-builder.js";


export class IetmBuilder {
	ietmDir: string;
	pageTemplate?: TemplateDelegate;
	figureTemplate?: TemplateDelegate;
	ietmJson?: IetmJson;

	constructor(ietmDir: string) {
		this.ietmDir = ietmDir;
	}

	get srcDir(): string {
		return resolvePath(this.ietmDir, "src");
	}

	get manualsDir(): string {
		return resolvePath(this.srcDir, "manuals");
	}

	get outputDir(): string {
		return resolvePath(this.ietmDir, "build");
	}

	async compileTemplate(file: string): Promise<HandlebarsTemplateDelegate> {
		const templateStr = await readFile(resolvePath(this.srcDir, file), "utf-8");
		return handlebars.compile(templateStr);
	}

	async compileSharedTemplates(): Promise<void> {
		this.pageTemplate = await this.compileTemplate("page.hbs");
		this.figureTemplate = await this.compileTemplate("helper-templates/figure.hbs");
	}

	async getJson(): Promise<IetmJson> {
		const file = resolvePath(this.srcDir, "ietm.json5");
		const json = await readFile(file, "utf-8");
		return json5.parse(json);
	}

	async getManualNames(): Promise<string[]> {
		return readdir(this.manualsDir);
	}

	async buildManual(name: string): Promise<void> {
		await new ManualBuilder(this, name).build();
	}

	async build(): Promise<void> {
		await this.compileSharedTemplates();

		const self = this; // eslint-disable-line @typescript-eslint/no-this-alias
		// eslint-disable-next-line func-names
		handlebars.registerHelper("figure", function(this: WorkPackageJson, id: string) {
			const figure = this.figures?.find((f) => f.id === id);
			return self.figureTemplate!(figure);
		});

		this.ietmJson = await this.getJson();

		const manualNames = await this.getManualNames();
		await Promise.all(manualNames.map(async(n) => this.buildManual(n)));
	}
}
