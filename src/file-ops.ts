import {readFile} from "node:fs/promises";

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export abstract class FileOps {
	static async read(file: string): Promise<string> {
		return readFile(file, "utf-8");
	}

	static async tryRead(file: string): Promise<string | undefined> {
		try {
			return await this.read(file);
		} catch (err) {
			// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
			if (err.code === "ENOENT") return undefined;
			throw err;
		}
	}
}
