import {readdir} from "fs/promises";
import {resolve as resolvePath, basename} from "node:path";

import {MetadataSourceSpec} from "./metadata-source.js";
import {MetadataSubject} from "./metadata-subject.js";
import {MetadataValidator} from "./metadata-validator.js";
import {ManualMetadata, manualMetadataValidator} from "./metadata-validators/manual.js";
import {WorkPackageBuilder, WorkPackageBuilderIetm} from "./work-package-builder.js";


export interface ManualBuilderIetm extends WorkPackageBuilderIetm {
	srcDir: string;
	manualsDir: string;
	outputDir: string;
}

export class ManualBuilder extends MetadataSubject<ManualMetadata> {
	ietm: ManualBuilderIetm;
	name: string;

	constructor(name: string, ietm: ManualBuilderIetm) {
		super();
		this.name = name;
		this.ietm = ietm;
	}

	get srcDir(): string {
		return resolvePath(this.ietm.manualsDir, this.name);
	}

	get outputDir(): string {
		return resolvePath(this.ietm.outputDir, this.name);
	}

	get metadataSources(): MetadataSourceSpec[] {
		return [resolvePath(this.srcDir, "manual.json5")];
	}

	get metadataValidator(): MetadataValidator<ManualMetadata> {
		return manualMetadataValidator;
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
		await new WorkPackageBuilder(name, this, this.ietm).build();
	}
}
