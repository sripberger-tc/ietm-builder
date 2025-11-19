
import {readdir, readFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import json5 from "json5";

import {IetmJson} from "./json-schemas/ietm.js";
import {ManualBuilder} from "./manual-builder.js";
import {TemplateManager} from "./template-manager.js";


export class IetmBuilder {
	ietmDir: string;
	ietmJson?: IetmJson;
	templateManager: TemplateManager;

	constructor(ietmDir: string) {
		this.ietmDir = ietmDir;
		this.templateManager = new TemplateManager(this);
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

	async getJson(): Promise<IetmJson> {
		const file = resolvePath(this.srcDir, "ietm.json5");
		return json5.parse(await readFile(file, "utf-8"));
	}

	async getManualNames(): Promise<string[]> {
		return readdir(this.manualsDir);
	}

	async buildManual(name: string): Promise<void> {
		await new ManualBuilder(this, name).build();
	}

	async build(): Promise<void> {
		this.ietmJson = await this.getJson();
		const manualNames = await this.getManualNames();
		await Promise.all(manualNames.map(async(n) => this.buildManual(n)));
	}
}
