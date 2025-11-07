import {basename, resolve as resolvePath} from "path";

import {expect} from "chai";
import mockFs from "mock-fs";

import {ManualTree} from "./manual-tree.js";


describe("ManualTree", () => {
	describe("::fromDir", () => {
		afterEach(() => {
			mockFs.restore();
		});

		// Most ManualTree::fromDir behavior is already tested in the IetmTree::fromDir spec.
		// This is simply a special case where ManualTree::fromDir is called directly using a
		// relative path. We want to make sure it is handled for consistency's sake.
		it("resolves relative dir path to an absolute one", async() => {
			const cwd = resolvePath(".");
			mockFs({
				// eslint-disable-next-line @typescript-eslint/naming-convention
				"some-wp.hbs": "work package content",
			});

			expect(await ManualTree.fromDir(".")).to.deep.equalInAnyOrder({
				type: "manual",
				name: basename(cwd),
				dir: cwd,
				children: [
					{
						name: "some-wp",
						type: "workPackage",
						dir: cwd,
					},
				],
			});
		});
	});
});
