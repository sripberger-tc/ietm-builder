import {expect} from "chai";
import sinon, {SinonStubbedInstance} from "sinon";

import {MetadataSourceList} from "./metadata-source-list.js";
import {MetadataSource} from "./metadata-source.js";
import {RawMetadata} from "./raw-metadata.js";


describe("MetadataSourceList", () => {
	describe("::fromSpecs", () => {
		it("maps provided specs into an instance", () => {
			const fooSource = new MetadataSource("foo");
			const barSource = new MetadataSource("bar");
			sinon.stub(MetadataSource, "fromSpec")
				.withArgs("foo").returns(fooSource)
				.withArgs("bar").returns(barSource);

			expect(MetadataSourceList.fromSpecs(["foo", "bar"]).sources).to.deep.equal([
				fooSource,
				barSource,
			]);
		});
	});

	describe("#readFirst", () => {
		let foo: SinonStubbedInstance<MetadataSource>;
		let bar: SinonStubbedInstance<MetadataSource>;
		let baz: SinonStubbedInstance<MetadataSource>;
		let bazRaw: RawMetadata;
		let list: MetadataSourceList;

		beforeEach(() => {
			foo = sinon.createStubInstance(MetadataSource);
			foo.read.resolves();

			bar = sinon.createStubInstance(MetadataSource);
			bar.read.resolves();

			baz = sinon.createStubInstance(MetadataSource);
			bazRaw = new RawMetadata("baz format", "baz contents");
			baz.read.resolves(bazRaw);

			list = new MetadataSourceList([foo, bar, baz]);
		});

		it("resolves with the first successful read in the list", async() => {
			expect(await list.readFirst()).to.equal(bazRaw);
		});

		it("stops after a successful read", async() => {
			const barRaw = new RawMetadata("bar format", "bar contents");
			bar.read.resolves(barRaw);

			expect(await list.readFirst()).to.equal(barRaw);
			expect(baz.read).to.not.be.called;
		});

		it("resolves with undefined if no reads are successful", async() => {
			baz.read.resolves();

			expect(await list.readFirst()).to.be.undefined;
		});
	});
});
