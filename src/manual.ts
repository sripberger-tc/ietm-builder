import {readdir} from "fs/promises";
import {resolve as resolvePath, basename} from "node:path";

import {MetadataSource} from "./metadata/metadata-source.js";
import {MetadataSubject} from "./metadata/metadata-subject.js";
import {MetadataValidator} from "./metadata/metadata-validator.js";
import {ManualMetadata, manualMetadataValidator} from "./metadata/validators/manual.js";
import {WorkPackage, WorkPackageIetm} from "./work-package.js";


export interface ManualIetm extends WorkPackageIetm {
	srcDir: string;
	manualsDir: string;
	outputDir: string;
}

export class Manual extends MetadataSubject<ManualMetadata> {
	ietm: ManualIetm;
	name: string;

	constructor(name: string, ietm: ManualIetm) {
		super();
		this.name = name;
		this.ietm = ietm;
	}

	get srcDir(): string {
		return resolvePath(this.ietm.manualsDir, this.name);
	}

	get metadataSources(): MetadataSource[] {
		return ["manual.json5"];
	}

	get metadataValidator(): MetadataValidator<ManualMetadata> {
		return manualMetadataValidator;
	}

	get outputDir(): string {
		return resolvePath(this.ietm.outputDir, this.name);
	}

	async build(): Promise<void> {
		const workPackageNames = await this.getWorkPackageNames();
		await Promise.all(workPackageNames.map(async(n) => this.buildWorkPackage(n)));
	}

	private async getWorkPackageNames(): Promise<string[]> {
		const filenames = await readdir(this.srcDir);
		return filenames
			.filter((n) => n.endsWith(".hbs"))
			.map((n) => basename(n, ".hbs"));
	}

	private async buildWorkPackage(name: string): Promise<void> {
		await new WorkPackage(name, this, this.ietm).build();
	}
}
