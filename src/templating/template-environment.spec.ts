import {expect} from "chai";
import Handlebars from "handlebars"; // eslint-disable-line @typescript-eslint/naming-convention
import sinon, {SinonStub} from "sinon";

import {TemplateEnvironment} from "./template-environment.js";


describe("TemplateEnvironment", () => {
	let handlebars: typeof Handlebars;
	let environment: TemplateEnvironment;

	beforeEach(() => {
		handlebars = Handlebars.create();
		environment = new TemplateEnvironment(handlebars);
	});

	describe("#registerHelper", () => {
		const name = "someHelperName";
		let helper: SinonStub;
		let registerStub: SinonStub;

		beforeEach(() => {
			helper = sinon.stub().named("helper").returns("helper result");
			registerStub = sinon.stub(handlebars, "registerHelper");
		});

		it("registers a handlebars helper with provided name and a function", () => {
			environment.registerHelper(name, helper);

			expect(registerStub).to.be.calledOnceWithExactly(name, sinon.match.func);
			expect(registerStub).to.be.calledOn(handlebars);
		});

		describe("registered function", () => {
			let fn: Function; // eslint-disable-line @typescript-eslint/no-unsafe-function-type

			beforeEach(() => {
				environment.registerHelper(name, helper);

				// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
				fn = registerStub.firstCall.args[1];
			});

			it("calls the helper with context from `this` prepended to arguments", () => {
				const context = {foo: "bar"};

				// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
				const result = fn.call(context, "baz", "qux");

				expect(helper).to.be.calledOnceWithExactly(context, "baz", "qux");
				expect(result).to.equal("helper result");
			});
		});
	});

	describe("compile", () => {
		it("compiles a template string using handlebars", () => {
			const str = "template string";
			const template = (): string => "template result";
			const compileStub = sinon.stub(handlebars, "compile").returns(template);

			const result = environment.compile(str);

			expect(compileStub).to.be.calledOnceWithExactly(str);
			expect(compileStub).to.be.calledOn(handlebars);
			expect(result).to.equal(template);
		});
	});
});
