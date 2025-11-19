
import {readdir, readFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";
import json5 from "json5";

import {IetmJson} from "./json-schemas/ietm.js";
import {WorkPackageJson} from "./json-schemas/work-package.js";
import {ManualBuilder} from "./manual-builder.js";


export class IetmBuilder {
	ietmDir: string;
	ietmJson?: IetmJson;
	private _pageTemplate?: TemplateDelegate;
	private _figureTemplate?: TemplateDelegate;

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

	async compileTemplate(file: string): Promise<TemplateDelegate> {
		const templateStr = await readFile(resolvePath(this.srcDir, file), "utf-8");
		return handlebars.compile(templateStr);
	}

	async getPageTemplate(): Promise<TemplateDelegate> {
		if (!this._pageTemplate) {
			this._pageTemplate = await this.compileTemplate("page.hbs");
		}
		return this._pageTemplate;
	}

	async getFigureTemplate(): Promise<TemplateDelegate> {
		if (!this._figureTemplate) {
			this._figureTemplate = await this.compileTemplate("helper-templates/figure.hbs");
		}
		return this._figureTemplate;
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
		const figureTemplate = await this.getFigureTemplate();
		// eslint-disable-next-line func-names
		handlebars.registerHelper("figure", function(this: WorkPackageJson, id: string) {
			const figure = this.figures?.find((f) => f.id === id);
			return figureTemplate(figure);
		});

		this.ietmJson = await this.getJson();

		const manualNames = await this.getManualNames();
		await Promise.all(manualNames.map(async(n) => this.buildManual(n)));
	}
}
