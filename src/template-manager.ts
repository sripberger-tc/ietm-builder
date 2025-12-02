import {readFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";

import {Ietm} from "./ietm.js";


export class TemplateManager {
	ietm: Ietm;
	private _pageTemplate?: TemplateDelegate;
	private _figureTemplate?: TemplateDelegate;

	constructor(ietm: Ietm) {
		this.ietm = ietm;
	}

	async compileTemplate(file: string): Promise<TemplateDelegate> {
		const templateStr = await readFile(resolvePath(this.ietm.srcDir, file), "utf-8");
		return handlebars.compile(templateStr);
	}

	async getPageTemplate(): Promise<TemplateDelegate> {
		if (!this._pageTemplate) {
			this._pageTemplate = await this.compileTemplate("templates/page.hbs");
		}
		return this._pageTemplate;
	}

	async getFigureTemplate(): Promise<TemplateDelegate> {
		if (!this._figureTemplate) {
			this._figureTemplate = await this.compileTemplate("templates/figure.hbs");
		}
		return this._figureTemplate;
	}
}
