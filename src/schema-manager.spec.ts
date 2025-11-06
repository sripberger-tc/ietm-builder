import {expect} from "chai";
import sinon from "sinon";

import {Ajv, ajvWrapper} from "./ajv-wrapper.js";
import {SchemaManager} from "./schema-manager.js";


describe("SchemaManager", () => {
	describe("::create", () => {
		it("returns an instance with desired AJV settings", () => {
			const ajv: Ajv = {} as unknown as Ajv;
			const ajvStub = sinon.stub().returns(ajv);
			sinon.replace.usingAccessor(ajvWrapper, "Ajv", ajvStub as unknown as typeof Ajv);

			const result = SchemaManager.create();

			expect(ajvStub).to.be.calledOnce;
			expect(ajvStub).to.be.calledWithNew;
			expect(ajvStub).to.be.calledWith({useDefaults: true, allErrors: true});
			expect(result).to.be.an.instanceOf(SchemaManager);
			expect(result.ajv).to.equal(ajv);
		});
	});

	describe("::shared", () => {
		it("creates and returns an instance", () => {
			const manager = SchemaManager.create();
			sinon.stub(SchemaManager, "create").returns(manager);

			expect(SchemaManager.shared()).to.equal(manager);
		});

		it("returns the same instance on subsequent calls", () => {
			const shared = SchemaManager.shared();

			expect(SchemaManager.shared()).to.equal(shared);
		});
	});

	describe("::reset", () => {
		it("removes the shared instance", () => {
			SchemaManager.shared();
			const manager = SchemaManager.create();
			sinon.stub(SchemaManager, "create").returns(manager);

			SchemaManager.reset();

			expect(SchemaManager.shared()).to.equal(manager);
		});
	});

	it("caches compiled json schema validators by name", () => {
		const manager = SchemaManager.create();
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
			const manager = SchemaManager.create();
			manager.compile("foo", {});

			expect(() => {
				manager.compile("foo", {});
			}).to.throw("Duplicate schema name 'foo'");
		});
	});

	describe("#validator", () => {
		it("throws if schema with name has not been compiled", () => {
			const manager = SchemaManager.create();
			manager.compile("foo", {});

			expect(() => {
				manager.validator("bar");
			}).to.throw("Unknown schema name 'bar'");
		});
	});
});
