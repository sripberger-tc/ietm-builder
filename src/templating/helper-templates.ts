import {join as joinPath} from "node:path";

import {
	FigureMetadata,
	ParagraphMetadata,
	TableMetadata,
} from "../metadata/validators/work-package.js";

import {Template} from "./template.js";


export interface MissingHelperTargetTemplateContext {
	helperName: string;
	id: string;
}

export interface HelperTemplateMap {
	paragraph: Template<ParagraphMetadata>;
	table: Template<TableMetadata>;
	figure: Template<FigureMetadata>;
	missing: Template<MissingHelperTargetTemplateContext>;
}

export class HelperTemplates implements HelperTemplateMap {
	map: HelperTemplateMap;

	constructor(map: HelperTemplateMap) {
		this.map = map;
	}

	get paragraph(): Template<ParagraphMetadata> {
		return this.map.paragraph;
	}

	get table(): Template<TableMetadata> {
		return this.map.table;
	}

	get figure(): Template<FigureMetadata> {
		return this.map.figure;
	}

	get missing(): Template<MissingHelperTargetTemplateContext> {
		return this.map.missing;
	}

	static async fromDir(dir: string): Promise<HelperTemplates> {
		return new HelperTemplates({
			paragraph: await Template.fromFile(joinPath(dir, "paragraph.hbs")),
			table: await Template.fromFile(joinPath(dir, "table.hbs")),
			figure: await Template.fromFile(joinPath(dir, "figure.hbs")),
			missing: await Template.fromFile(joinPath(dir, "missing.hbs")),
		});
	}
}
