import {expect} from "chai";
import sinon from "sinon";

import {JsonParser} from "./json-parser.js";


describe("JsonParser", () => {
	it("parses the provided string with JSON.parse", () => {
		const str = "{\"foo\": \"bar\"}";
		const parseSpy = sinon.spy(JSON, "parse");

		const result = new JsonParser().parse(str);

		expect(parseSpy).to.be.calledOnceWithExactly(str);
		expect(result).to.equal(parseSpy.firstCall.returnValue);
	});
});
