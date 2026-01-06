import rehypeFormat from "rehype-format";
import rehypeParse from "rehype-parse";
import rehypeStringify from "rehype-stringify";
import {unified as realUnified} from "unified";


let unified = realUnified;

export interface HtmlProcessorOutput {
	toString(): string;
}

export interface HtmlProcessor {
	process(html: string): Promise<HtmlProcessorOutput>;
}

export class HtmlFormatter {
	processor: HtmlProcessor;

	constructor(processor: HtmlProcessor) {
		this.processor = processor;
	}

	static create(): HtmlFormatter {
		return new HtmlFormatter(
			unified()
				.use(rehypeParse)
				.use(rehypeFormat, {indent: "\t"})
				.use(rehypeStringify),
		);
	}

	async format(html: string): Promise<string> {
		return (await this.processor.process(html)).toString();
	}
}

export const unifiedWrapper = {
	get unified() {
		return unified;
	},
	set unified(value) {
		unified = value;
	},
};
