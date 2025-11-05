import {dirname, resolve as resolvePath} from "node:path";

import {findUp} from "find-up";


export async function sampleIetmPath(): Promise<string> {
	const packagePath = await findUp("package.json", {cwd: import.meta.dirname});
	if (!packagePath) throw new Error("could not find project root: package.json not found");
	const rootPath = dirname(packagePath);
	return resolvePath(rootPath, "sample-ietm");
};
