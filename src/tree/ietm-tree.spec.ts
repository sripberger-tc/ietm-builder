/* eslint-disable @typescript-eslint/naming-convention */
import {resolve as resolvePath} from "node:path";

import {expect} from "chai";
import mockFs from "mock-fs";

import {IetmTree} from "./ietm-tree.js";


describe("IetmTree", () => {
	describe("::fromDir", ()=> {
		// mockFs makes fake directories and files available in the current working directory,
		// so we will need an absolute path under that for our unit tests.
		const ietmDir = resolvePath(".", "path/to/some-ietm");

		afterEach(() => {
			mockFs.restore();
		});

		it("builds a tree from the provided ietm directory", async() => {
			mockFs({
				"path/to/some-ietm": {
					manuals: {
						foo: {
							"bar.hbs": "foo-bar content",
							"baz.hbs": "foo-baz content",
							"qux.hbs": "foo-qux content",
						},
						otherManual: {
							"wp1.hbs": "otherManual-wp1 content",
							"wp2.hbs": "otherManual-wp1 content",
						},
					},
				},
			});

			expect(await IetmTree.fromDir(ietmDir)).to.deep.equalInAnyOrder({
				type: "ietm",
				dir: ietmDir,
				children: [
					{
						type: "manual",
						name: "foo",
						dir: resolvePath(ietmDir, "manuals/foo"),
						children: [
							{
								type: "workPackage",
								name: "bar",
								dir: resolvePath(ietmDir, "manuals/foo"),
							},
							{
								type: "workPackage",
								name: "baz",
								dir: resolvePath(ietmDir, "manuals/foo"),
							},
							{
								type: "workPackage",
								name: "qux",
								dir: resolvePath(ietmDir, "manuals/foo"),
							},
						],
					},
					{
						type: "manual",
						name: "otherManual",
						dir: resolvePath(ietmDir, "manuals/otherManual"),
						children: [
							{
								type: "workPackage",
								name: "wp1",
								dir: resolvePath(ietmDir, "manuals/otherManual"),
							},
							{
								type: "workPackage",
								name: "wp2",
								dir: resolvePath(ietmDir, "manuals/otherManual"),
							},
						],
					},
				],
			});
		});

		it("resolves relative dir path to absolute", async() => {
			mockFs({
				"path/to/some-ietm": {
					manuals: {
						foo: {
							"bar.hbs": "bar contents",
						},
					},
				},
			});

			expect(await IetmTree.fromDir("path/to/some-ietm")).to.deep.equalInAnyOrder({
				type: "ietm",
				dir: ietmDir,
				children: [
					{
						type: "manual",
						name: "foo",
						dir: resolvePath(ietmDir, "manuals/foo"),
						children: [
							{
								type: "workPackage",
								name: "bar",
								dir: resolvePath(ietmDir, "manuals/foo"),
							},
						],
					},
				],
			});
		});

		it("does not include manual front pages as work packages", async() => {
			mockFs({
				"path/to/some-ietm": {
					manuals: {
						foo: {
							"bar.hbs": "bar contents",
							"front.hbs": "manual front page",
						},
					},
				},
			});

			expect(await IetmTree.fromDir(ietmDir)).to.deep.equalInAnyOrder({
				type: "ietm",
				dir: ietmDir,
				children: [
					{
						type: "manual",
						name: "foo",
						dir: resolvePath(ietmDir, "manuals/foo"),
						children: [
							{
								type: "workPackage",
								name: "bar",
								dir: resolvePath(ietmDir, "manuals/foo"),
							},
						],
					},
				],
			});
		});

		it("ignores files without .hbs extension in manual directories", async() => {
			mockFs({
				"path/to/some-ietm": {
					manuals: {
						foo: {
							"bar.hbs": "bar contents",
							"stray.txt": "stray file contents",
						},
					},
				},
			});

			expect(await IetmTree.fromDir(ietmDir)).to.deep.equalInAnyOrder({
				type: "ietm",
				dir: ietmDir,
				children: [
					{
						type: "manual",
						name: "foo",
						dir: resolvePath(ietmDir, "manuals/foo"),
						children: [
							{
								type: "workPackage",
								name: "bar",
								dir: resolvePath(ietmDir, "manuals/foo"),
							},
						],
					},
				],
			});
		});

		it("ignores directories with .hbs extension in manual directories", async() => {
			mockFs({
				"path/to/some-ietm": {
					manuals: {
						foo: {
							"bar.hbs": "bar content",
							"stray.hbs": {},
						},
					},
				},
			});

			expect(await IetmTree.fromDir(ietmDir)).to.deep.equalInAnyOrder({
				type: "ietm",
				dir: ietmDir,
				children: [
					{
						type: "manual",
						name: "foo",
						dir: resolvePath(ietmDir, "manuals/foo"),
						children: [
							{
								type: "workPackage",
								name: "bar",
								dir: resolvePath(ietmDir, "manuals/foo"),
							},
						],
					},
				],
			});
		});

		it("ignores files included directly in the manuals directory", async() => {
			mockFs({
				"path/to/some-ietm": {
					manuals: {
						foo: {"bar.hbs": "bar contents"},
						stray: "stray file contents",
					},
				},
			});

			expect(await IetmTree.fromDir(ietmDir)).to.deep.equalInAnyOrder({
				type: "ietm",
				dir: ietmDir,
				children: [
					{
						type: "manual",
						name: "foo",
						dir: resolvePath(ietmDir, "manuals/foo"),
						children: [
							{
								type: "workPackage",
								name: "bar",
								dir: resolvePath(ietmDir, "manuals/foo"),
							},
						],
					},
				],
			});
		});
	});
});
