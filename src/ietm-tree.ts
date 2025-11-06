import {readdir} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";


export class IetmTree {
	type?: "ietm" | "manual" | "workPackage";
	name?: string;
	dir?: string;
	children?: IetmTree[];

	static async fromDir(ietmDir: string): Promise<IetmTree> {
		const result = new IetmTree();
		result.type = "ietm";
		result.dir = ietmDir;
		result.children = [];

		const manualsDir = resolvePath(ietmDir, "manuals");
		const manualsEntries = await readdir(manualsDir, {withFileTypes: true});
		const manualNames = manualsEntries
			.filter((e) => e.isDirectory())
			.map((e) => e.name);

		for (const manualName of manualNames) {
			const manualDir = resolvePath(manualsDir, manualName);
			const manual = new IetmTree();
			result.children.push(manual);
			manual.type = "manual";
			manual.name = manualName;
			manual.dir = manualDir;
			manual.children = [];

			const manualFiles = await readdir(manualDir, {withFileTypes: true});

			const wpNames = manualFiles
				.filter((e) => e.isFile())
				.map((e) => e.name)
				.filter((f) => f.endsWith(".hbs") && f !== "front.hbs")
				.map((f) => f.slice(0, -4));

			for (const wpName of wpNames) {
				const workPackage = new IetmTree();
				manual.children.push(workPackage);
				workPackage.type = "workPackage";
				workPackage.dir = manualDir;
				workPackage.name = wpName;
			}
		}

		return result;
	}
}
