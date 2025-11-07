import {readdir} from "node:fs/promises";
import {resolve as resolvePath} from "node:path";

import {ManualTree} from "./manual-tree.js";
import {Tree} from "./tree.js";


export class IetmTree extends Tree {
	constructor(dir: string) {
		super("ietm", dir);
	}

	static async fromDir(dir: string): Promise<IetmTree> {
		const result = new IetmTree(resolvePath(dir));
		result.children = await result.getChildren();
		return result;
	}

	private async getChildren(): Promise<ManualTree[]> {
		const manualsDir = resolvePath(this.dir, "manuals");
		const entries = await readdir(manualsDir, {withFileTypes: true});
		return Promise.all(
			entries
				.filter((e) => e.isDirectory())
				.map(async(e) => ManualTree.fromDir(resolvePath(manualsDir, e.name))),
		);
	}
}
