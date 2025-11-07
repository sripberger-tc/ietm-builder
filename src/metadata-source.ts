import {readFile} from "fs/promises";


export class MetadataSource {
	file: string;
	isFrontMatter: boolean;

	constructor(file: string, isFrontMatter = false) {
		this.file = file;
		this.isFrontMatter = isFrontMatter;
	}

	async read(): Promise<string | undefined> {
		try {
			return await readFile(this.file, "utf-8");
		} catch (err) {
			// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
			if (err.code === "ENOENT") return undefined;
			throw err;
		}
	}
}
