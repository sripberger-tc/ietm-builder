import {readFile} from "fs/promises";

import {TemplateEnvironment, TemplateFunction} from "./template-environment.js";


export interface TemplateCompiler {
	compile(str: string): TemplateFunction;
}

export class Template<T = unknown> {
	fn: TemplateFunction<T>;

	constructor(fn: TemplateFunction) {
		this.fn = fn;
	}

	static async fromFile<T = unknown>(
		file: string,
		compiler?: TemplateCompiler,
	): Promise<Template<T>> {
		compiler = compiler ?? TemplateEnvironment.create();
		return new Template(compiler.compile(await readFile(file, "utf-8")));
	}

	apply(context: T): string {
		return this.fn(context);
	}
}
