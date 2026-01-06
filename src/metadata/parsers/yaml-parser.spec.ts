import {expect} from "chai";
import sinon from "sinon";
import yaml from "yaml";

import {YamlParser} from "./yaml-parser.js";


describe("YamlParser", () => {
	it("parses the provided string with yaml.parse", () => {
		const str = "foo: bar";
		const parseSpy = sinon.spy(yaml, "parse");

		const result = new YamlParser().parse(str);

		expect(parseSpy).to.be.calledOnceWithExactly(str);
		expect(result).to.equal(parseSpy.firstCall.returnValue);
	});
});
