import {mkdir, readFile, writeFile} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import handlebars, {TemplateDelegate} from "handlebars";
import json5 from "json5";
import rehypeFormat from "rehype-format";
import rehypeParse from "rehype-parse";
import rehypeStringify from "rehype-stringify";
import {unified} from "unified";

import {Ietm} from "./ietm.js";
import {WorkPackageJson} from "./json-schemas/work-package.js";
import {Manual} from "./manual.js";
import {WorkPackage} from "./work-package.js";


export class WorkPackageBuilder {
	name: string;
	manual: Manual;
	ietm: Ietm;
	private _metadata?: WorkPackageJson;

	constructor(name: string, manual: Manual, ietm: Ietm) {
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

	async getMetadata(): Promise<WorkPackageJson> {
		if (!this._metadata) this._metadata = await this.readMetadata();
		return this._metadata;
	}

	async getWorkPackage(): Promise<WorkPackage> {
		return {
			name: this.name,
			metadata: await this.getMetadata(),
		};
	}

	async build(): Promise<void> {
		const workPackageJson = await this.getMetadata();
		const workPackageTemplate = await this.getTemplate();

		const pageHtml = this.ietm.pageTemplate({
			title: workPackageJson.title,
			content: workPackageTemplate({
				ietm: this.ietm.metadata,
				manual: this.manual.metadata,
				...workPackageJson,
			}),
		});

		const formattedHtml = await unified()
			.use(rehypeParse)
			.use(rehypeFormat, {indent: "\t"})
			.use(rehypeStringify)
			.process(pageHtml);

		await this.writeOutput(formattedHtml.toString());
	}

	private async readMetadata(): Promise<WorkPackageJson> {
		const file = resolvePath(this.srcDir, `${this.name}.json5`);
		return json5.parse(await readFile(file, "utf-8"));
	}

	private async getTemplate(): Promise<TemplateDelegate> {
		const hbs = handlebars.create();
		const {figureTemplate} = this.ietm;
		// eslint-disable-next-line func-names
		hbs.registerHelper("figure", function(this: WorkPackageJson, id: string) {
			const figure = this.figures?.find((f) => f.id === id);
			return figureTemplate(figure);
		});

		const file = resolvePath(this.srcDir, `${this.name}.hbs`);
		return hbs.compile(await readFile(file, "utf-8"));
	}

	private async writeOutput(html: string): Promise<void> {
		await mkdir(this.outputDir, {recursive: true});
		await writeFile(this.outputFile, html);
	}
}
