import {mkdtemp, realpath, rm, writeFile, mkdir} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join as joinPath} from "node:path";

import {expect} from "chai";

import {IetmTree} from "./ietm-tree.js";


describe("IetmTree", () => {
	let ietmDir: string;

	beforeEach(async() => {
		// Workaround in case tmpdir returns a symlink, which happens on macOS.
		// Discussed here: https://github.com/nodejs/node/issues/11422
		const realtmpdir = await realpath(tmpdir());
		ietmDir = await mkdtemp(joinPath(realtmpdir, "tc-test-ietm-"));
	});

	afterEach(async() => {
		await rm(ietmDir, {recursive: true, force: true});
	});

	it("builds a tree from the provided ietm directory", async() => {
		await createStubManual("foo", ["bar", "baz", "qux"]);
		await createStubManual("otherManual", ["wp1", "wp2"]);

		expect(await IetmTree.fromDir(ietmDir)).to.deep.equalInAnyOrder({
			type: "ietm",
			dir: ietmDir,
			children: [
				{
					type: "manual",
					name: "foo",
					dir: joinPath(ietmDir, "manuals/foo"),
					children: [
						{
							type: "workPackage",
							name: "bar",
							dir: joinPath(ietmDir, "manuals/foo"),
						},
						{
							type: "workPackage",
							name: "baz",
							dir: joinPath(ietmDir, "manuals/foo"),
						},
						{
							type: "workPackage",
							name: "qux",
							dir: joinPath(ietmDir, "manuals/foo"),
						},
					],
				},
				{
					type: "manual",
					name: "otherManual",
					dir: joinPath(ietmDir, "manuals/otherManual"),
					children: [
						{
							type: "workPackage",
							name: "wp1",
							dir: joinPath(ietmDir, "manuals/otherManual"),
						},
						{
							type: "workPackage",
							name: "wp2",
							dir: joinPath(ietmDir, "manuals/otherManual"),
						},
					],
				},
			],
		});
	});

	it("does not include manual front pages as work packages", async() => {
		await writeFile(joinPath(ietmDir, "ietm.json5"), "ietm metadata");
		await createStubManual("foo", ["bar"]);
		await writeFile(joinPath(ietmDir, "manuals/foo/front.hbs"), "manual front page");

		expect(await IetmTree.fromDir(ietmDir)).to.deep.equalInAnyOrder({
			type: "ietm",
			dir: ietmDir,
			children: [
				{
					type: "manual",
					name: "foo",
					dir: joinPath(ietmDir, "manuals/foo"),
					children: [
						{
							type: "workPackage",
							name: "bar",
							dir: joinPath(ietmDir, "manuals/foo"),
						},
					],
				},
			],
		});
	});

	it("ignores files without .hbs extension in manual directories", async() => {
		await writeFile(joinPath(ietmDir, "ietm.json5"), "ietm metadata");
		await createStubManual("foo", ["bar"]);
		await writeFile(joinPath(ietmDir, "manuals/foo/stray.txt"), "stray file contents");

		expect(await IetmTree.fromDir(ietmDir)).to.deep.equalInAnyOrder({
			type: "ietm",
			dir: ietmDir,
			children: [
				{
					type: "manual",
					name: "foo",
					dir: joinPath(ietmDir, "manuals/foo"),
					children: [
						{
							type: "workPackage",
							name: "bar",
							dir: joinPath(ietmDir, "manuals/foo"),
						},
					],
				},
			],
		});
	});

	it("ignores directories with .hbs extension in manual directories", async() => {
		await writeFile(joinPath(ietmDir, "ietm.json5"), "ietm metadata");
		await createStubManual("foo", ["bar"]);
		await mkdir(joinPath(ietmDir, "manuals/foo/stray.hbs"));

		expect(await IetmTree.fromDir(ietmDir)).to.deep.equalInAnyOrder({
			type: "ietm",
			dir: ietmDir,
			children: [
				{
					type: "manual",
					name: "foo",
					dir: joinPath(ietmDir, "manuals/foo"),
					children: [
						{
							type: "workPackage",
							name: "bar",
							dir: joinPath(ietmDir, "manuals/foo"),
						},
					],
				},
			],
		});
	});

	it("ignores files included directly in the manuals directory", async() => {
		await writeFile(joinPath(ietmDir, "ietm.json5"), "ietm metadata");
		await createStubManual("foo", ["bar"]);
		await writeFile(joinPath(ietmDir, "manuals/stray"), "stray file contents");

		expect(await IetmTree.fromDir(ietmDir)).to.deep.equalInAnyOrder({
			type: "ietm",
			dir: ietmDir,
			children: [
				{
					type: "manual",
					name: "foo",
					dir: joinPath(ietmDir, "manuals/foo"),
					children: [
						{
							type: "workPackage",
							name: "bar",
							dir: joinPath(ietmDir, "manuals/foo"),
						},
					],
				},
			],
		});
	});

	async function createStubManual(
		name: string,
		workPackageNames: string[] = [],
	): Promise<void> {
		const manualDir = joinPath(ietmDir, "manuals", name);
		await mkdir(manualDir, {recursive: true});
		await Promise.all(workPackageNames.map(
			async(wpName) => writeFile(
				joinPath(manualDir, `${wpName}.hbs`),
				`${name}-${wpName} content`,
			),
		));
	}
});
