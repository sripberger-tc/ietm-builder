import {ValidateFunction} from "ajv";
import {expect} from "chai";
import sinon from "sinon";
import VError from "verror"; // eslint-disable-line @typescript-eslint/naming-convention

import {AjvManager} from "./ajv-manager.js";
import {Ajv, ajvWrapper} from "./ajv-wrapper.js";


describe("AjvManager", () => {
	describe("::create", () => {
		it("returns an instance with desired AJV settings", () => {
			const ajv: Ajv = {} as unknown as Ajv;
			const ajvStub = sinon.stub().returns(ajv);
			sinon.replace.usingAccessor(ajvWrapper, "Ajv", ajvStub as unknown as typeof Ajv);

			const result = AjvManager.create();

			expect(ajvStub).to.be.calledOnce;
			expect(ajvStub).to.be.calledWithNew;
			expect(ajvStub).to.be.calledWith({useDefaults: true, allErrors: true});
			expect(result).to.be.an.instanceOf(AjvManager);
			expect(result.ajv).to.equal(ajv);
		});
	});

	it("caches compiled json schema validators by name", () => {
		const manager = AjvManager.create();
		const ajvCompile = sinon.spy(manager.ajv, "compile");
		const fooBarSchema = {enum: ["foo", "bar"]};
		const barBazSchema = {enum: ["bar", "baz"]};

		manager.compile("fooBar", fooBarSchema);
		manager.compile("barBaz", barBazSchema);

		expect(ajvCompile).to.be.calledTwice;
		expect(ajvCompile.firstCall).to.be.calledWithExactly(fooBarSchema);
		expect(ajvCompile.secondCall).to.be.calledWithExactly(barBazSchema);

		expect(manager.validator("fooBar")).to.equal(ajvCompile.firstCall.returnValue);
		expect(manager.validator("barBaz")).to.equal(ajvCompile.secondCall.returnValue);
	});

	describe("#compile", () => {
		it("throws if name has already been used", () => {
			const manager = AjvManager.create();
			manager.compile("foo", {});

			expect(() => {
				manager.compile("foo", {});
			}).to.throw("Duplicate schema name 'foo'");
		});
	});

	describe("#validator", () => {
		it("throws if schema with name has not been compiled", () => {
			const manager = AjvManager.create();
			manager.compile("foo", {});

			expect(() => {
				manager.validator("bar");
			}).to.throw("Unknown schema name 'bar'");
		});
	});

	describe("#validate", () => {
		// This is being identified as both a block and an object literal, leading to conflicting
		// rules.
		// TODO: Find out config change to fix this.
		// eslint-disable-next-line @stylistic/block-spacing
		type Foo = {bar: string, qux?: number};
		const obj = {bar: "baz"} as const;
		let manager: AjvManager;
		let validateFn: sinon.SinonStub;

		beforeEach(() => {
			manager = AjvManager.create();
			validateFn = sinon.stub().named("validateFn").returns(true);
			sinon.stub(manager, "validator")
				.withArgs("foo")
				.returns(validateFn as unknown as ValidateFunction);
		});

		it("validates an object using the named schema, then returns it", () => {
			const result = manager.validate<Foo>("foo", obj);

			expect(validateFn).to.be.calledOnceWithExactly(obj);
			expect(result).to.equal(obj);
		});

		it("throws an error containing ajv errors array if object is not valid", () => {
			validateFn.returns(false);
			const ajvErrors = [{foo: "bar"}, {baz: "qux"}];
			// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
			(validateFn as any).errors = ajvErrors;

			expect(() => {
				manager.validate<Foo>("foo", obj);
			}).to.throw("Invalid data").that.satisfies((err: Error) => {
				expect(err.name).to.equal("invalid_data");
				expect(VError.info(err)).to.deep.equal({ajvErrors});
				return true;
			});
		});
	});
});
