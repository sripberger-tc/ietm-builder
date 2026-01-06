import {expect} from "chai";
import rehypeFormat from "rehype-format";
import rehypeParse from "rehype-parse";
import rehypeStringify from "rehype-stringify";
import sinon from "sinon";
import {unified} from "unified";

import {
	HtmlFormatter,
	HtmlProcessor,
	HtmlProcessorOutput,
	unifiedWrapper,
} from "./html-formatter.js";


class TestProcessor implements HtmlProcessor {
	/* eslint-disable-next-line
		@typescript-eslint/require-await,
		@typescript-eslint/no-unused-vars,
		no-unused-vars
	*/
	async process(html: string): Promise<HtmlProcessorOutput> {
		return undefined as any; // eslint-disable-line @typescript-eslint/no-unsafe-return
	}
}

class TestProcessorOutput implements HtmlProcessorOutput {
	toString(): string {
		return undefined as any; // eslint-disable-line @typescript-eslint/no-unsafe-return
	}
}

describe("HtmlFormatter", () => {
	describe("::create", () => {
		it("creates an instance with a processor from unified.js", ()=> {
			const processor = unified();
			const useSpy = sinon.spy(processor, "use");

			const unifiedFn = sinon.stub().returns(processor);
			sinon.replace.usingAccessor(unifiedWrapper, "unified", unifiedFn as any);

			const result = HtmlFormatter.create();

			expect(result.processor).to.equal(processor);
			expect(useSpy.args).to.deep.equal([
				[rehypeParse],
				[rehypeFormat, {indent: "\t"}],
				[rehypeStringify],
			]);
		});
	});

	describe("#format", () => {
		it("formats an html string with the instance's processor", async() => {
			const output = sinon.createStubInstance(TestProcessorOutput);
			output.toString.returns("processor output");

			const processor = sinon.createStubInstance(TestProcessor);
			processor.process.withArgs("some html string").resolves(output);

			expect(await new HtmlFormatter(processor).format("some html string"))
				.to.equal("processor output");
		});
	});
});
