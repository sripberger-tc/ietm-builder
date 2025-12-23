
import {readdir} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import {TemplateDelegate} from "handlebars";

import {ManualBuilder} from "./manual-builder.js";
import {MetadataSourceSpec} from "./metadata-source.js";
import {MetadataSubject} from "./metadata-subject.js";
import {MetadataValidator} from "./metadata-validator.js";
import {IetmMetadata, ietmMetadataValidator} from "./metadata-validators/ietm.js";
import {TemplateManager} from "./template-manager.js";


export class IetmBuilder extends MetadataSubject<IetmMetadata> {
	ietmDir: string;
	templateManager: TemplateManager;

	constructor(ietmDir: string) {
		super();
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

	get metadataSources(): MetadataSourceSpec[] {
		return [resolvePath(this.srcDir, "ietm.json5")];
	}

	get metadataValidator(): MetadataValidator<IetmMetadata> {
		return ietmMetadataValidator;
	}

	async getPageTemplate(): Promise<TemplateDelegate> {
		return this.templateManager.getPageTemplate();
	}

	async getFigureTemplate(): Promise<TemplateDelegate> {
		return this.templateManager.getFigureTemplate();
	}

	async build(): Promise<void> {
		const manualNames = await this.getManualNames();
		await Promise.all(manualNames.map(async(n) => this.buildManual(n)));
	}

	private async getManualNames(): Promise<string[]> {
		return readdir(this.manualsDir);
	}

	private async buildManual(name: string): Promise<void> {
		await new ManualBuilder(name, this).build();
	}
}
