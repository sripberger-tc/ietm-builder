
import {readdir, readFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import {TemplateDelegate} from "handlebars";
import json5 from "json5";

import {Ietm} from "./ietm.js";
import {IetmJson} from "./json-schemas/ietm.js";
import {ManualBuilder} from "./manual-builder.js";
import {TemplateManager} from "./template-manager.js";


export class IetmBuilder {
	ietmDir: string;
	templateManager: TemplateManager;
	private _metadata: IetmJson;

	constructor(ietmDir: string) {
		this.ietmDir = ietmDir;
		this.templateManager = new TemplateManager(this.templatesDir);
	}

	get srcDir(): string {
		return resolvePath(this.ietmDir, "src");
	}

	get templatesDir(): string {
		return resolvePath(this.srcDir, "templates");
	}

	get manualsDir(): string {
		return resolvePath(this.srcDir, "manuals");
	}

	get outputDir(): string {
		return resolvePath(this.ietmDir, "build");
	}

	async getPageTemplate(): Promise<TemplateDelegate> {
		return this.templateManager.getPageTemplate();
	}

	async getFigureTemplate(): Promise<TemplateDelegate> {
		return this.templateManager.getFigureTemplate();
	}

	async getMetadata(): Promise<IetmJson> {
		if (!this._metadata) this._metadata = await this.readMetadata();
		return this._metadata;
	}

	async getIetm(): Promise<Ietm> {
		return {
			srcDir: this.srcDir,
			manualsDir: this.manualsDir,
			outputDir: this.outputDir,
			metadata: await this.getMetadata(),
			pageTemplate: await this.templateManager.getPageTemplate(),
			figureTemplate: await this.templateManager.getFigureTemplate(),
		};
	}

	async build(): Promise<void> {
		const ietm = await this.getIetm();
		const manualNames = await this.getManualNames();
		await Promise.all(manualNames.map(async(n) => this.buildManual(n, ietm)));
	}

	private async readMetadata(): Promise<IetmJson> {
		const file = resolvePath(this.srcDir, "ietm.json5");
		return json5.parse(await readFile(file, "utf-8"));
	}

	private async getManualNames(): Promise<string[]> {
		return readdir(this.manualsDir);
	}

	private async buildManual(name: string, ietm: Ietm): Promise<void> {
		await new ManualBuilder(ietm, name).build();
	}
}
