import {expect} from "chai";
import sinon, {SinonStubbedInstance} from "sinon";

import {TemplateCollection} from "./templating/template-collection.js";
import {TemplateEnvironment} from "./templating/template-environment.js";
import {WorkPackageCompiler} from "./work-package-compiler.js";
import {WorkPackageHelperFactory} from "./work-package-helper-factory.js";


describe("WorkPackageCompiler", () => {
	let templateEnv: SinonStubbedInstance<TemplateEnvironment>;
	let compiler: WorkPackageCompiler;

	beforeEach(() => {
		templateEnv = sinon.createStubInstance(TemplateEnvironment);
		compiler = new WorkPackageCompiler(templateEnv);
	});

	describe("::create", () => {
		it("creates an instance using the default template environment", () => {
			const otherTemplateEnv = TemplateEnvironment.create();
			sinon.stub(TemplateEnvironment, "create").returns(otherTemplateEnv);

			const result = WorkPackageCompiler.create();

			expect(result).to.be.an.instanceOf(WorkPackageCompiler);
			expect(result.templateEnvironment).to.equal(otherTemplateEnv);
		});
	});

	describe("::createWithHelpers", () => {
		it("creates an instance with registered helpers", () => {
			const templateCollection = new TemplateCollection();
			const otherCompiler = WorkPackageCompiler.create();
			sinon.stub(WorkPackageCompiler, "create").returns(otherCompiler);
			sinon.stub(otherCompiler, "registerHelpers").returnsThis();

			const result = WorkPackageCompiler.createWithHelpers(templateCollection);

			expect(result).to.equal(otherCompiler);
			expect(otherCompiler.registerHelpers).to.be.calledOnceWith(
				sinon.match.same(templateCollection),
			);
		});
	});

	describe("#registerHelpers", () => {
		it("registers all work package helpers", () => {
			const templateCollection = new TemplateCollection();
			const factory = sinon.createStubInstance(WorkPackageHelperFactory);
			sinon.stub(WorkPackageHelperFactory, "create")
				.withArgs(sinon.match.same(templateCollection))
				.returns(factory);

			const paragraphHelper = (): string => "paragraph helper result";
			factory.createHelper.withArgs("paragraph").returns(paragraphHelper);

			const tableHelper = (): string => "table helper result";
			factory.createHelper.withArgs("table").returns(tableHelper);

			const figureHelper = (): string => "figure helper result";
			factory.createHelper.withArgs("figure").returns(figureHelper);

			const result = compiler.registerHelpers(templateCollection);

			expect(templateEnv.registerHelper).to.be.calledThrice;
			expect(templateEnv.registerHelper).to.be.calledWith("paragraph", paragraphHelper);
			expect(templateEnv.registerHelper).to.be.calledWith("table", tableHelper);
			expect(templateEnv.registerHelper).to.be.calledWith("figure", figureHelper);
			expect(result).to.equal(compiler);
		});
	});

	describe("#compile", () => {
		it("compiles strings using the template environment", () => {
			const str = "work package template string";
			const templateFunction = (): string => "template result";
			templateEnv.compile.withArgs(str).returns(templateFunction);

			expect(compiler.compile(str)).to.equal(templateFunction);
		});
	});
});
