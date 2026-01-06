import {expect} from "chai";
import sinon, {SinonStub} from "sinon";
import VError from "verror"; // eslint-disable-line @typescript-eslint/naming-convention

import {MetadataParser, Parser} from "./metadata-parser.js";
import {JsonParser} from "./parsers/json-parser.js";
import {Json5Parser} from "./parsers/json5-parser.js";
import {YamlParser} from "./parsers/yaml-parser.js";


class FooParser implements Parser {
	parse(): any {
		return undefined;
	}
}

describe("MetadataParser", () => {
	describe("::forFormat", () => {
		it("uses JsonParser for json", () => {
			expect(MetadataParser.forFormat("json").parser).to.be.an.instanceOf(JsonParser);
		});

		it("uses Json5Parser for json5", () => {
			expect(MetadataParser.forFormat("json5").parser).to.instanceOf(Json5Parser);
		});

		it("uses YamlParser for yaml", () => {
			expect(MetadataParser.forFormat("yaml").parser).to.instanceOf(YamlParser);
		});

		it("throws for unknown formats", () => {
			expect(() => {
				MetadataParser.forFormat("foo");
			}).to.throw("Unknown metadata format 'foo'").that.satisfies((err: Error) => {
				expect(err.name).to.equal("unknown_metadata_format");
				return true;
			});
		});
	});

	describe("#parse", () => {
		let fooParser: FooParser;
		let parser: MetadataParser;
		let parseFoo: SinonStub;

		beforeEach(() => {
			fooParser = new FooParser();
			parser = new MetadataParser(fooParser);
			parseFoo = sinon.stub(fooParser, "parse");
		});

		it("parses string with parser and returns result", () => {
			const str = "string to parse";
			const parseResult = {foo: "bar"};
			parseFoo.withArgs(str).returns(parseResult);

			expect(parser.parse(str)).to.equal(parseResult);
		});

		it("wraps parsing errors with VError", () => {
			const parsingError = new Error("some parsing error");
			parseFoo.throws(parsingError);

			expect(() => {
				parser.parse("string to parse");
			}).to.throw("Failed to parse metadata").that.satisfies((err: Error) => {
				expect(err.name).to.equal("metadata_parsing_failed");
				expect(VError.cause(err)).to.equal(parsingError);
				return true;
			});
		});
	});
});
