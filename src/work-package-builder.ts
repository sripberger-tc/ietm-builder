import {mkdir, writeFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";
import rehypeFormat from "rehype-format";
import rehypeParse from "rehype-parse";
import rehypeStringify from "rehype-stringify";
import {unified} from "unified";

import {FrontMatterRemover} from "./front-mattter-remover.js";
import {MetadataSourceSpec} from "./metadata-source.js";
import {MetadataSubject} from "./metadata-subject.js";
import {MetadataValidator} from "./metadata-validator.js";
import {IetmMetadata} from "./metadata-validators/ietm.js";
import {ManualMetadata} from "./metadata-validators/manual.js";
import {
	WorkPackageMetadata,
	workPackageMetadataValidator,
} from "./metadata-validators/work-package.js";


export interface WorkPackageBuilderManual {
	srcDir: string;
	outputDir: string;
	getMetadata(): Promise<ManualMetadata>;
}

export interface WorkPackageBuilderIetm {
	getMetadata(): Promise<IetmMetadata>;
	getPageTemplate(): Promise<TemplateDelegate>;
	getFigureTemplate(): Promise<TemplateDelegate>;
}

export class WorkPackageBuilder extends MetadataSubject<WorkPackageMetadata> {
	name: string;
	manual: WorkPackageBuilderManual;
	ietm: WorkPackageBuilderIetm;

	constructor(name: string, manual: WorkPackageBuilderManual, ietm: WorkPackageBuilderIetm) {
		super();
		this.name = name;
		this.manual = manual;
		this.ietm = ietm;
	}

	get srcDir(): string {
		return this.manual.srcDir;
	}

	get outputDir(): string {
		return this.manual.outputDir;
	}

	get outputFile(): string {
		return resolvePath(this.outputDir, `${this.name}.html`);
	}

	get metadataSources(): MetadataSourceSpec[] {
		return [
			{file: resolvePath(this.srcDir, `${this.name}.hbs`), isFrontMatter: true},
			resolvePath(this.srcDir, `${this.name}.json5`),
			resolvePath(this.srcDir, `${this.name}.json`),
		];
	}

	get metadataValidator(): MetadataValidator<WorkPackageMetadata> {
		return workPackageMetadataValidator;
	}

	async build(): Promise<void> {
		const workPackageMetadata = await this.getMetadata();
		const workPackageTemplate = await this.getTemplate();
		const pageTemplate = await this.ietm.getPageTemplate();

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

	private async getTemplate(): Promise<TemplateDelegate> {
		const hbs = handlebars.create();
		const figureTemplate = await this.ietm.getFigureTemplate();
		// eslint-disable-next-line func-names
		hbs.registerHelper("figure", function(this: WorkPackageMetadata, id: string) {
			const figure = this.figures?.find((f) => f.id === id);
			return figureTemplate(figure);
		});

		const file = resolvePath(this.srcDir, `${this.name}.hbs`);
		return hbs.compile(await FrontMatterRemover.forFile(file).read());
	}

	private async writeOutput(html: string): Promise<void> {
		await mkdir(this.outputDir, {recursive: true});
		await writeFile(this.outputFile, html);
	}
}
