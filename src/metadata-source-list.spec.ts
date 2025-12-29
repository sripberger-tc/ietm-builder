import {expect} from "chai";
import sinon, {SinonStub} from "sinon";

import {MetadataSourceList} from "./metadata-source-list.js";
import {RawMetadata} from "./raw-metadata.js";


describe("MetadataSourceList", () => {
	let rawFromFile: SinonStub;
	let rawFromFrontMatter: SinonStub;

	beforeEach(() => {
		rawFromFile = sinon.stub(RawMetadata, "fromFile").resolves();
		rawFromFrontMatter = sinon.stub(RawMetadata, "fromFrontMatter").resolves();
	});

	it("reads from each source in the list, relative to the provided directory", async() => {
		const list = MetadataSourceList.create("/path/to/some/dir", [
			"some-file",
			"../other-file",
			"subdir/yet-another-file",
			"/some/other/dir/with/another-file",
			{file: "front-matter-file", isFrontMatter: true},
			{file: "../other-front-matter-file", isFrontMatter: true},
		]);

		await list.readFirst();

		expect(rawFromFile.args).to.deep.equal([
			["/path/to/some/dir/some-file"],
			["/path/to/some/other-file"],
			["/path/to/some/dir/subdir/yet-another-file"],
			["/some/other/dir/with/another-file"],
		]);
		expect(rawFromFrontMatter.args).to.deep.equal([
			["/path/to/some/dir/front-matter-file"],
			["/path/to/some/other-front-matter-file"],
		]);
	});

	it("resolves with the first successful read", async() => {
		const list = MetadataSourceList.create("/path/to/some/dir", ["foo", "bar", "baz"]);
		const bazRaw = new RawMetadata("baz format", "baz contents");
		rawFromFile.withArgs("/path/to/some/dir/baz").resolves(bazRaw);

		expect(await list.readFirst()).to.equal(bazRaw);
	});

	it("stops after a successful read", async() => {
		const list = MetadataSourceList.create("/path/to/some/dir", ["foo", "bar", "baz"]);
		const barRaw = new RawMetadata("bar format", "bar contents");
		rawFromFile.withArgs("/path/to/some/dir/bar").resolves(barRaw);

		expect(await list.readFirst()).to.equal(barRaw);
		expect(rawFromFile).to.be.calledTwice;
	});

	it("resolves with undefined if no reads are successful", async() => {
		const list = MetadataSourceList.create("/path/to/some/dir", ["foo", "bar", "baz"]);

		expect(await list.readFirst()).to.be.undefined;
	});
});
