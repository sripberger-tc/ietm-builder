import {mkdir, writeFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import rehypeFormat from "rehype-format";
import rehypeParse from "rehype-parse";
import rehypeStringify from "rehype-stringify";
import {unified} from "unified";

import {FrontMatterRemover} from "./metadata/front-mattter-remover.js";
import {MetadataSource} from "./metadata/metadata-source.js";
import {MetadataSubject} from "./metadata/metadata-subject.js";
import {MetadataValidator} from "./metadata/metadata-validator.js";
import {IetmMetadata} from "./metadata/validators/ietm.js";
import {ManualMetadata} from "./metadata/validators/manual.js";
import {
	WorkPackageMetadata,
	workPackageMetadataValidator,
} from "./metadata/validators/work-package.js";
import {TemplateCollection} from "./templating/template-collection.js";
import {TemplateFunction} from "./templating/template-environment.js";
import {WorkPackageCompiler} from "./work-package-compiler.js";


export interface WorkPackageManual {
	srcDir: string;
	outputDir: string;
	getMetadata(): Promise<ManualMetadata>;
}

export interface WorkPackageIetm {
	getMetadata(): Promise<IetmMetadata>;
	getTemplates(): Promise<TemplateCollection>;
	getWorkPackageCompiler(): Promise<WorkPackageCompiler>;
}

export class WorkPackage extends MetadataSubject<WorkPackageMetadata> {
	name: string;
	manual: WorkPackageManual;
	ietm: WorkPackageIetm;

	constructor(name: string, manual: WorkPackageManual, ietm: WorkPackageIetm) {
		super();
		this.name = name;
		this.manual = manual;
		this.ietm = ietm;
	}

	get srcDir(): string {
		return this.manual.srcDir;
	}

	get metadataSources(): MetadataSource[] {
		return [
			{file: `${this.name}.hbs`, isFrontMatter: true},
			`${this.name}.json5`,
			`${this.name}.json`,
		];
	}

	get metadataValidator(): MetadataValidator<WorkPackageMetadata> {
		return workPackageMetadataValidator;
	}

	get outputDir(): string {
		return this.manual.outputDir;
	}

	get outputFile(): string {
		return resolvePath(this.outputDir, `${this.name}.html`);
	}

	async build(): Promise<void> {
		const workPackageMetadata = await this.getMetadata();
		const workPackageTemplate = await this.getTemplate();
		const templates = await this.ietm.getTemplates();
		const pageTemplate = templates.template("page");

		const pageHtml = pageTemplate({
			title: workPackageMetadata.title,
			content: workPackageTemplate({
				ietm: await this.ietm.getMetadata(),
				manual: await this.manual.getMetadata(),
				...workPackageMetadata,
			}),
		});

		const formattedHtml = await unified()
			.use(rehypeParse)
			.use(rehypeFormat, {indent: "\t"})
			.use(rehypeStringify)
			.process(pageHtml);

		await this.writeOutput(formattedHtml.toString());
	}

	private async getTemplate(): Promise<TemplateFunction> {
		const compiler = await this.ietm.getWorkPackageCompiler();
		const file = resolvePath(this.srcDir, `${this.name}.hbs`);
		const templateStr = await FrontMatterRemover.forFile(file).read();
		return compiler.compile(templateStr);
	}

	private async writeOutput(html: string): Promise<void> {
		await mkdir(this.outputDir, {recursive: true});
		await writeFile(this.outputFile, html);
	}
}
