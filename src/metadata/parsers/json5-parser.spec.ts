import {expect} from "chai";
import json5 from "json5";
import sinon from "sinon";

import {Json5Parser} from "./json5-parser.js";


describe("Json5Parser", () => {
	it("parses the provided string with JSON5.parse", () => {
		const str = "{foo: \"bar\"}";
		const parseSpy = sinon.spy(json5, "parse");

		const result = new Json5Parser().parse(str);

		expect(parseSpy).to.be.calledOnceWithExactly(str);
		expect(result).to.equal(parseSpy.firstCall.returnValue);
	});
});
