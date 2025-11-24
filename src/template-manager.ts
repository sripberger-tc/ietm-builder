import {readFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";

import {IetmBuilder} from "./ietm-builder.js";


export class TemplateManager {
	ietmBuilder: IetmBuilder;
	private _pageTemplate?: TemplateDelegate;
	private _figureTemplate?: TemplateDelegate;
	private _tocTemplate?: TemplateDelegate;

	constructor(ietmBuilder: IetmBuilder) {
		this.ietmBuilder = ietmBuilder;
	}

	async compileTemplate(file: string): Promise<TemplateDelegate> {
		const templateStr = await readFile(resolvePath(this.ietmBuilder.srcDir, file), "utf-8");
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

	async getTocTemplate(): Promise<TemplateDelegate> {
		if (!this._tocTemplate) {
			this._tocTemplate = await this.compileTemplate("templates/toc.hbs");
		}
		return this._tocTemplate;
	}
}
