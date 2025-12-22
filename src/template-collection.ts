import {readdir, readFile} from "node:fs/promises";
import {basename, join as joinPath} from "node:path";

import {TemplateEnvironment, TemplateFunction} from "./template-environment.js";


export class TemplateCollection {
	private _templates: Record<string, TemplateFunction> = {};

	static async fromDir(dir: string): Promise<TemplateCollection> {
		const filenames = await this.templateFilenames(dir);
		const templateNames = filenames.map((f) => basename(f, ".hbs"));
		const templates = await this.templateFunctions(dir, filenames);

		const collection = new TemplateCollection();
		templateNames.forEach((name, index) => {
			// eslint-disable-next-line no-underscore-dangle
			collection._templates[name] = templates[index];
		});

		return collection;
	}

	private static async templateFilenames(dir: string): Promise<string[]> {
		return (await readdir(dir, {withFileTypes: true}))
			.filter((e) => e.isFile() && e.name.endsWith(".hbs"))
			.map((e) => e.name);
	}

	private static async templateFunctions(
		dir: string,
		filenames: string[],
	): Promise<TemplateFunction[]> {
		const files = filenames.map((f) => joinPath(dir, f));
		const strings = await Promise.all(files.map(async(f) => readFile(f, "utf-8")));
		const environment = TemplateEnvironment.create();
		return strings.map((t) => environment.compile(t));
	}

	template(name: string): TemplateFunction {
		const template = this._templates[name];
		if (template) return template;
		throw new Error(`Unknown template name: '${name}'`);
	}
}
