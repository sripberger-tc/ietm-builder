import {Dirent} from "node:fs";
import {readdir} from "node:fs/promises";
import {basename, resolve as resolvePath} from "node:path";

import {Tree} from "./tree.js";
import {WorkPackageTree} from "./work-package-tree.js";


export class ManualTree extends Tree {
	name: string;

	constructor(dir: string, name: string) {
		super("manual", dir);
		this.name = name;
	}

	static async fromDir(dir: string): Promise<ManualTree> {
		const fullDir = resolvePath(dir);
		const result = new ManualTree(fullDir, basename(fullDir));
		result.children = await result.getChildren();
		return result;
	}

	private async getChildren(): Promise<WorkPackageTree[]> {
		const entries = await readdir(this.dir, {withFileTypes: true});
		return entries
			.filter((e) => isWorkPackage(e))
			.map((e) => new WorkPackageTree(this.dir, e.name.slice(0, -4)));
	}
}

function isWorkPackage(entry: Dirent): boolean {
	return entry.isFile() &&
		entry.name.endsWith(".hbs") &&
		entry.name !== "front.hbs";
}
