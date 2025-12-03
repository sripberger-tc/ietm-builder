import {readFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";


export class TemplateManager {
	templatesDir: string;
	private _pageTemplate?: TemplateDelegate;
	private _figureTemplate?: TemplateDelegate;

	constructor(templatesDir: string) {
		this.templatesDir = templatesDir;
	}

	async compileTemplate(file: string): Promise<TemplateDelegate> {
		const templateStr = await readFile(resolvePath(this.templatesDir, file), "utf-8");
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
			this._figureTemplate = await this.compileTemplate("figure.hbs");
		}
		return this._figureTemplate;
	}
}
