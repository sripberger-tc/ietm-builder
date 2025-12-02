import {readdir} from "fs/promises";
import {readFile} from "node:fs/promises";
import {resolve as resolvePath, basename} from "node:path";

import json5 from "json5";

import {Ietm} from "./ietm.js";
import {ManualJson} from "./json-schemas/manual.js";
import {Manual} from "./manual.js";
import {WorkPackageBuilder} from "./work-package-builder.js";


export class ManualBuilder implements Manual {
	ietm: Ietm;
	name: string;
	private _metadata?: ManualJson;

	constructor(ietm: Ietm, manualName: string) {
		this.ietm = ietm;
		this.name = manualName;
	}

	get srcDir(): string {
		return resolvePath(this.ietm.manualsDir, this.name);
	}

	get outputDir(): string {
		return resolvePath(this.ietm.outputDir, this.name);
	}

	async getMetadata(): Promise<ManualJson> {
		if (!this._metadata) this._metadata = await this.readMetadata();
		return this._metadata;
	}

	async build(): Promise<void> {
		const workPackageNames = await this.getWorkPackageNames();
		await Promise.all(workPackageNames.map(async(n) => this.buildWorkPackage(n)));
	}

	private async readMetadata(): Promise<ManualJson> {
		const file = resolvePath(this.srcDir, "manual.json5");
		return json5.parse(await readFile(file, "utf-8"));
	}

	private async getWorkPackageNames(): Promise<string[]> {
		const filenames = await readdir(this.srcDir);
		return filenames
			.filter((n) => n.endsWith(".hbs"))
			.map((n) => basename(n, ".hbs"));
	}

	private async buildWorkPackage(name: string): Promise<void> {
		await new WorkPackageBuilder(name, this, this.ietm).build();
	}
}
