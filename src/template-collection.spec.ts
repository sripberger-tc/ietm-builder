import {mkdir, mkdtemp, rm, writeFile} from "node:fs/promises";
import {join as joinPath} from "node:path";

import {expect} from "chai";
import sinon, {SinonStubbedInstance} from "sinon";
import tempDir from "temp-dir";

import {TemplateCollection} from "./template-collection.js";
import {TemplateEnvironment} from "./template-environment.js";


describe("TemplateCollection", () => {
	const fooTemplateStr = "foo template string";
	const barTemplateStr = "bar template string";
	const fooTemplateFn = (): string => "foo template result";
	const barTemplateFn = (): string => "bar template result";
	let testDir: string;
	let environment: SinonStubbedInstance<TemplateEnvironment>;

	beforeEach(async() => {
		testDir = await mkdtemp(joinPath(tempDir, "ietm-builder-test-"));

		await writeFile(joinPath(testDir, "foo.hbs"), fooTemplateStr);
		await writeFile(joinPath(testDir, "bar.hbs"), barTemplateStr);

		environment = sinon.createStubInstance(TemplateEnvironment);
		sinon.stub(TemplateEnvironment, "create").returns(environment);

		environment.compile.withArgs(fooTemplateStr).returns(fooTemplateFn);
		environment.compile.withArgs(barTemplateStr).returns(barTemplateFn);
	});

	afterEach(async() => {
		await rm(testDir, {recursive: true, force: true});
	});

	it("compiles templates from the provided directory", async() => {
		const collection = await TemplateCollection.fromDir(testDir);

		expect(collection.template("foo")).to.equal(fooTemplateFn);
		expect(collection.template("bar")).to.equal(barTemplateFn);
	});

	it("throws for unknown template names", async() => {
		const collection = await TemplateCollection.fromDir(testDir);

		expect(() => {
			collection.template("baz");
		}).to.throw("Unknown template name: 'baz'");
	});

	it("ignores files without the .hbs extension", async() => {
		const bazTemplateStr = "baz template string";
		const bazTemplateFn = (): string => "baz template reuslt";
		await writeFile(joinPath(testDir, "baz"), bazTemplateStr);
		environment.compile.withArgs(bazTemplateStr).returns(bazTemplateFn);

		const collection = await TemplateCollection.fromDir(testDir);

		expect(() => {
			collection.template("baz");
		}).to.throw();
	});

	it("ignores directories with the .hbs extension", async() => {
		await mkdir(joinPath(testDir, "baz.hbs"));

		const collection = await TemplateCollection.fromDir(testDir);

		expect(() => {
			collection.template("baz");
		}).to.throw();
	});
});
