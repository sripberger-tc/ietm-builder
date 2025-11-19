import {readdir} from "fs/promises";
import {readFile} from "node:fs/promises";
import {resolve as resolvePath, basename} from "node:path";

import json5 from "json5";

import {IetmBuilder} from "./ietm-builder.js";
import {ManualJson} from "./json-schemas/manual.js";
import {WorkPackageBuilder} from "./work-package-builder.js";


export class ManualBuilder {
	ietmBuilder: IetmBuilder;
	manualName: string;
	manualJson?: ManualJson;

	constructor(ietmBuilder: IetmBuilder, manualName: string) {
		this.ietmBuilder = ietmBuilder;
		this.manualName = manualName;
	}

	get manualDir(): string {
		return resolvePath(this.ietmBuilder.manualsDir, this.manualName);
	}

	get outputDir(): string {
		return resolvePath(this.ietmBuilder.outputDir, this.manualName);
	}

	async getManualJson(): Promise<ManualJson> {
		const file = resolvePath(this.manualDir, "manual.json5");
		return json5.parse(await readFile(file, "utf-8"));
	}

	async getWorkPackageNames(): Promise<string[]> {
		const filenames = await readdir(this.manualDir);
		return filenames
			.filter((n) => n.endsWith(".hbs"))
			.map((n) => basename(n, ".hbs"));
	}

	async build(): Promise<void> {
		this.manualJson = await this.getManualJson();
		const workPackageNames = await this.getWorkPackageNames();
		await Promise.all(
			workPackageNames.map(async(n) => new WorkPackageBuilder(this, n).build()),
		);
	}
}
