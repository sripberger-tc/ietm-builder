import {readdir} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import {HtmlFormatter} from "./html-formatter.js";
import {Manual} from "./manual.js";
import {MetadataSource} from "./metadata/metadata-source.js";
import {MetadataSubject} from "./metadata/metadata-subject.js";
import {MetadataValidator} from "./metadata/metadata-validator.js";
import {IetmMetadata, ietmMetadataValidator} from "./metadata/validators/ietm.js";
import {TemplateCollection} from "./templating/template-collection.js";
import {WorkPackageCompiler} from "./work-package-compiler.js";


export class Ietm extends MetadataSubject<IetmMetadata> {
	ietmDir: string;

	private _templates?: TemplateCollection;
	private _workPackageCompiler?: WorkPackageCompiler;
	private _htmlFormatter?: HtmlFormatter;

	constructor(ietmDir: string) {
		super();
		this.ietmDir = ietmDir;
	}

	get srcDir(): string {
		return resolvePath(this.ietmDir, "src");
	}

	get metadataSources(): MetadataSource[] {
		return ["ietm.json5"];
	}

	get metadataValidator(): MetadataValidator<IetmMetadata> {
		return ietmMetadataValidator;
	}

	get templatesDir(): string {
		return resolvePath(this.srcDir, "templates");
	}

	get helperTemplatesDir(): string {
		return resolvePath(this.templatesDir, "helpers");
	}

	get manualsDir(): string {
		return resolvePath(this.srcDir, "manuals");
	}

	get outputDir(): string {
		return resolvePath(this.ietmDir, "build");
	}

	get htmlFormatter(): HtmlFormatter {
		if (!this._htmlFormatter) this._htmlFormatter = HtmlFormatter.create();
		return this._htmlFormatter;
	}

	async getTemplates(): Promise<TemplateCollection> {
		if (!this._templates) {
			this._templates = await TemplateCollection.fromDir(this.templatesDir);
		}
		return this._templates;
	}

	async getWorkPackageCompiler(): Promise<WorkPackageCompiler> {
		if (!this._workPackageCompiler) {
			const helperTemplates = await TemplateCollection.fromDir(this.helperTemplatesDir);
			this._workPackageCompiler = WorkPackageCompiler.createWithHelpers(helperTemplates);
		}
		return this._workPackageCompiler;
	}

	async build(): Promise<void> {
		const manualNames = await this.getManualNames();
		await Promise.all(manualNames.map(async(n) => this.buildManual(n)));
	}

	private async getManualNames(): Promise<string[]> {
		return readdir(this.manualsDir);
	}

	private async buildManual(name: string): Promise<void> {
		await new Manual(name, this).build();
	}
}
