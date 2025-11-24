import {readdir} from "fs/promises";
import {readFile, writeFile} from "node:fs/promises";
import {resolve as resolvePath, basename} from "node:path";

import json5 from "json5";

import {IetmBuilder} from "./ietm-builder.js";
import {IetmJson} from "./json-schemas/ietm.js";
import {ManualJson} from "./json-schemas/manual.js";
import {TemplateManager} from "./template-manager.js";
import {WorkPackageBuilder} from "./work-package-builder.js";


export class ManualBuilder {
	ietmBuilder: IetmBuilder;
	name: string;
	private _metadata?: ManualJson;

	constructor(ietmBuilder: IetmBuilder, manualName: string) {
		this.ietmBuilder = ietmBuilder;
		this.name = manualName;
	}

	get srcDir(): string {
		return resolvePath(this.ietmBuilder.manualsDir, this.name);
	}

	get outputDir(): string {
		return resolvePath(this.ietmBuilder.outputDir, this.name);
	}

	get templateManager(): TemplateManager {
		return this.ietmBuilder.templateManager;
	}

	async getMetadata(): Promise<ManualJson> {
		if (!this._metadata) this._metadata = await this.readMetadata();
		return this._metadata;
	}

	async getIetmMetadata(): Promise<IetmJson> {
		return this.ietmBuilder.getMetadata();
	}

	async build(): Promise<void> {
		const workPackageNames = await this.getWorkPackageNames();
		await Promise.all(workPackageNames.map(async(n) => this.buildWorkPackage(n)));
		await this.buildTableOfContents();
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
		await new WorkPackageBuilder(this, name).build();
	}

	private async buildTableOfContents(): Promise<void> {
		const template = await this.templateManager.getTocTemplate();
		const pageTemplate = await this.templateManager.getPageTemplate();
		const metadata = await this.getMetadata();
		const workPackageNames = await this.getWorkPackageNames();
		const contents: ContentsItem = {
			label: metadata.label,
			title: metadata.title,
			href: `front.html`,
			children: await Promise.all(workPackageNames.map(async(workPackageName) => {
				const wpBuilder = new WorkPackageBuilder(this, workPackageName);
				const wpMetadata = await wpBuilder.getMetadata();
				const wpHref = `${workPackageName}.html`;
				return {
					label: wpMetadata.label,
					title: wpMetadata.title,
					href: wpHref,
					children: wpMetadata.paragraphs.map((paragraph) => ({
						label: paragraph.label,
						title: paragraph.title,
						href: `${wpHref}#${paragraph.id}`,
					})),
				};
			})),
		};

		const toc = template(contents);
		const tocPath = resolvePath(this.outputDir, "toc.html");
		const tocPage = pageTemplate({ content: toc })
		await writeFile(tocPath, tocPage);
	}
}

interface ContentsItem {
	label: string;
	title: string;
	href: string;
	children?: ContentsItem[]
}
