import {readdir} from "fs/promises";
import {readFile} from "node:fs/promises";
import {resolve as resolvePath, basename} from "node:path";

import json5 from "json5";

import {ManualMetadata} from "./metadata-validators/manual.js";
import {WorkPackageBuilder, WorkPackageBuilderIetm} from "./work-package-builder.js";


export interface ManualBuilderIetm extends WorkPackageBuilderIetm {
	srcDir: string;
	manualsDir: string;
	outputDir: string;
}

export class ManualBuilder {
	ietm: ManualBuilderIetm;
	name: string;
	private _metadata?: ManualMetadata;

	constructor(name: string, ietm: ManualBuilderIetm) {
		this.name = name;
		this.ietm = ietm;
	}

	get srcDir(): string {
		return resolvePath(this.ietm.manualsDir, this.name);
	}

	get outputDir(): string {
		return resolvePath(this.ietm.outputDir, this.name);
	}

	async getMetadata(): Promise<ManualMetadata> {
		if (!this._metadata) this._metadata = await this.readMetadata();
		return this._metadata;
	}

	async build(): Promise<void> {
		const workPackageNames = await this.getWorkPackageNames();
		await Promise.all(workPackageNames.map(async(n) => this.buildWorkPackage(n)));
	}

	private async readMetadata(): Promise<ManualMetadata> {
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
