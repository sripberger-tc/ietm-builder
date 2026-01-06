import {expect} from "chai";
import sinon, {SinonStub, SinonStubbedInstance} from "sinon";

import {TemplateCollection} from "./templating/template-collection.js";
import {WorkPackageTemplateContext} from "./work-package-compiler.js";
import {
	WorkPackageHelperFactory,
	WorkPackageHelperFunction,
	WorkPackageHelperName,
	WorkPackageHelperTarget,
} from "./work-package-helper-factory.js";


describe("WorkPackageHelperFactory", () => {
	describe("::create", () => {
		it("creates an instance with the provided template collection", () => {
			const templateCollection = new TemplateCollection();

			const result = WorkPackageHelperFactory.create(templateCollection);

			expect(result).to.be.an.instanceOf(WorkPackageHelperFactory);
			expect(result.templateCollection).to.equal(templateCollection);
		});
	});

	describe("::arrayName", () => {
		it("returns the target array name for the provided helper name", () => {
			expect(WorkPackageHelperFactory.arrayName("paragraph")).to.equal("paragraphs");
			expect(WorkPackageHelperFactory.arrayName("table")).to.equal("tables");
			expect(WorkPackageHelperFactory.arrayName("figure")).to.equal("figures");
		});
	});

	describe("::findHelperTarget", () => {
		const helperName = "someHelperName" as WorkPackageHelperName;
		const arrayName = "someArrayName";
		let foo: WorkPackageHelperTarget;
		let bar: WorkPackageHelperTarget;
		let context: WorkPackageTemplateContext;

		beforeEach(() => {
			foo = {id: "foo"};
			bar = {id: "bar"};
			context = {[arrayName]: [foo, bar]} as unknown as WorkPackageTemplateContext;

			sinon.stub(WorkPackageHelperFactory, "arrayName")
				.withArgs(helperName)
				.returns(arrayName);
		});

		it("returns the specified helper target", () => {
			expect(WorkPackageHelperFactory.findHelperTarget(context, helperName, "foo"))
				.to.equal(foo);

			expect(WorkPackageHelperFactory.findHelperTarget(context, helperName, "bar"))
				.to.equal(bar);
		});

		it("returns undefined if target is not found", () => {
			expect(WorkPackageHelperFactory.findHelperTarget(context, helperName, "baz"))
				.to.be.undefined;
		});
	});

	describe("#createHelper", () => {
		const helperName = "someHelperName" as WorkPackageHelperName;
		let helperTemplate: SinonStub;
		let missingTargetTemplate: SinonStub;
		let templateCollection: SinonStubbedInstance<TemplateCollection>;
		let factory: WorkPackageHelperFactory;

		beforeEach(() => {
			helperTemplate = sinon.stub().named("helperTemplate")
				.returns("helper template result");

			missingTargetTemplate = sinon.stub().named("missingTargetTemplate")
				.returns("missing target template result");

			templateCollection = sinon.createStubInstance(TemplateCollection);
			templateCollection.template.withArgs(helperName).returns(helperTemplate);
			templateCollection.template.withArgs("missing").returns(missingTargetTemplate);

			factory = new WorkPackageHelperFactory(templateCollection);
		});

		it("returns a function", () => {
			expect(factory.createHelper(helperName)).to.be.a("function");
		});

		describe("returned function", () => {
			let helper: WorkPackageHelperFunction;
			let context: WorkPackageTemplateContext;
			let helperTarget: WorkPackageHelperTarget;

			beforeEach(() => {
				helper = factory.createHelper(helperName);
				context = {title: "Some work package"} as unknown as WorkPackageTemplateContext;
				helperTarget = {id: "foo"};

				sinon.stub(WorkPackageHelperFactory, "findHelperTarget")
					.withArgs(context, helperName, "foo")
					.returns(helperTarget);
			});

			it("finds the helper target and puts it through the appropriate template", () => {
				const result = helper(context, "foo");

				expect(helperTemplate).to.be.calledOnceWith(helperTarget);
				expect(result).to.equal(helperTemplate.firstCall.returnValue);
			});

			it("uses the missing target template if the helper target is not found", () => {
				const result = helper(context, "bar");

				expect(missingTargetTemplate).to.be.calledOnceWith({helperName, id: "bar"});
				expect(result).to.equal(missingTargetTemplate.firstCall.returnValue);
			});
		});
	});
});
