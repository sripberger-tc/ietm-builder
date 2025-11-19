import {readdir} from "fs/promises";
import {readFile} from "node:fs/promises";
import {resolve as resolvePath, basename} from "node:path";

import json5 from "json5";

import {IetmBuilder} from "./ietm-builder.js";
import {ManualJson} from "./json-schemas/manual.js";
import {TemplateManager} from "./template-manager.js";
import {WorkPackageBuilder} from "./work-package-builder.js";


export class ManualBuilder {
	ietmBuilder: IetmBuilder;
	name: string;
	manualJson?: ManualJson;

	constructor(ietmBuilder: IetmBuilder, manualName: string) {
		this.ietmBuilder = ietmBuilder;
		this.name = manualName;
	}

	get srcDir(): string {
		return resolvePath(this.ietmBuilder.manualsDir, this.name);
	}

	get outputDir(): string {
		return resolvePath(this.ietmBuilder.outputDir, this.name);
	}

	get templateManager(): TemplateManager {
		return this.ietmBuilder.templateManager;
	}

	async getJson(): Promise<ManualJson> {
		const file = resolvePath(this.srcDir, "manual.json5");
		return json5.parse(await readFile(file, "utf-8"));
	}

	async getWorkPackageNames(): Promise<string[]> {
		const filenames = await readdir(this.srcDir);
		return filenames
			.filter((n) => n.endsWith(".hbs"))
			.map((n) => basename(n, ".hbs"));
	}

	async buildWorkPackage(name: string): Promise<void> {
		await new WorkPackageBuilder(this, name).build();
	}

	async build(): Promise<void> {
		this.manualJson = await this.getJson();
		const workPackageNames = await this.getWorkPackageNames();
		await Promise.all(workPackageNames.map(async(n) => this.buildWorkPackage(n)));
	}
}
