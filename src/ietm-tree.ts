import {Dirent} from "node:fs";
import {readdir} from "node:fs/promises";
import {basename, resolve as resolvePath} from "node:path";


type TreeType = "ietm" | "manual" | "workPackage";

class Tree {
	type: TreeType;
	dir: string;
	children?: Tree[];

	constructor(type: TreeType, dir: string) {
		this.type = type;
		this.dir = dir;
	}
}

class WorkPackageTree extends Tree {
	name: string;

	constructor(dir: string, name: string) {
		super("workPackage", dir);
		this.name = name;
	}
}

class ManualTree extends Tree {
	name: string;

	constructor(dir: string, name: string) {
		super("manual", dir);
		this.name = name;
	}

	static async fromDir(dir: string): Promise<ManualTree> {
		const result = new ManualTree(dir, basename(dir));
		result.children = await result.getChildren();
		return result;
	}

	private static isWorkPackage(entry: Dirent): boolean {
		return entry.isFile() &&
			entry.name.endsWith(".hbs") &&
			entry.name !== "front.hbs";
	}

	private async getChildren(): Promise<WorkPackageTree[]> {
		const entries = await readdir(this.dir, {withFileTypes: true});
		return entries
			.filter((e) => ManualTree.isWorkPackage(e))
			.map((e) => new WorkPackageTree(this.dir, e.name.slice(0, -4)));
	}
}

export class IetmTree extends Tree {
	constructor(dir: string) {
		super("ietm", dir);
	}

	static async fromDir(dir: string): Promise<IetmTree> {
		const result = new IetmTree(dir);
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
