import {readdir, readFile, rm} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import {expect} from "chai";

import {IetmBuilder} from "./ietm-builder.js";
import {sampleIetmPath} from "./test-utils/sample-ietm-path.js";


describe("IETM Builder", () => {
	it("builds the sample ietm", async() => {
		const builder = new IetmBuilder(await sampleIetmPath());

		await rm(builder.outputDir, {recursive: true, force: true});

		await builder.build();

		await assertEqualDirs(
			builder.outputDir,
			resolvePath(builder.ietmDir, "expected"),
		);
	});
});

/* eslint-disable no-await-in-loop */
async function assertEqualDirs(actual: string, expected: string): Promise<void> {
	const actualEntities = await readdir(actual, {withFileTypes: true});
	const expectedEntities = await readdir(expected, {withFileTypes: true});

	const actualFiles = actualEntities.filter((e) => e.isFile()).map((e) => e.name);
	const expectedFiles = expectedEntities.filter((e) => e.isFile()).map((e) => e.name);
	expect(actualFiles).to.deep.equal(expectedFiles);

	for (const file of actualFiles) {
		const actualContents = await readFile(resolvePath(actual, file), "utf-8");
		const expectedContents = await readFile(resolvePath(expected, file), "utf-8");
		expect(actualContents).to.equal(expectedContents);
	}

	const actualDirs = actualEntities.filter((e) => e.isDirectory()).map((e) => e.name);
	const expectedDirs = expectedEntities.filter((e) => e.isDirectory()).map((e) => e.name);
	expect(actualDirs).to.deep.equal(expectedDirs);

	for (const dir of actualDirs) {
		await assertEqualDirs(resolvePath(actual, dir), resolvePath(expected, dir));
	}
}
/* eslint-enable no-await-in-loop */
