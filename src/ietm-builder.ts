
import {readdir, readFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import {TemplateDelegate} from "handlebars";
import json5 from "json5";

import {Ietm} from "./ietm.js";
import {ManualBuilder} from "./manual-builder.js";
import {IetmMetadata} from "./metadata-validators/ietm.js";
import {TemplateManager} from "./template-manager.js";


export class IetmBuilder implements Ietm {
	ietmDir: string;
	templateManager: TemplateManager;
	private _metadata: IetmMetadata;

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

	async getMetadata(): Promise<IetmMetadata> {
		if (!this._metadata) this._metadata = await this.readMetadata();
		return this._metadata;
	}

	async build(): Promise<void> {
		const manualNames = await this.getManualNames();
		await Promise.all(manualNames.map(async(n) => this.buildManual(n)));
	}

	private async readMetadata(): Promise<IetmMetadata> {
		const file = resolvePath(this.srcDir, "ietm.json5");
		return json5.parse(await readFile(file, "utf-8"));
	}

	private async getManualNames(): Promise<string[]> {
		return readdir(this.manualsDir);
	}

	private async buildManual(name: string): Promise<void> {
		await new ManualBuilder(name, this).build();
	}
}
