import {MetadataFile} from "./metadata-file.js";
import {MetadataSource} from "./metadata-source.js";
import {RawMetadata} from "./raw-metadata.js";


export class MetadataFileList {
	files: MetadataFile[];

	constructor(files: MetadataFile[] = []) {
		this.files = files;
	}

	static create(dir: string, sources: MetadataSource[]): MetadataFileList {
		return new MetadataFileList(sources.map((s) => MetadataFile.create(dir, s)));
	}

	async readFirst(): Promise<RawMetadata | undefined> {
		for (const source of this.files) {
			const raw = await source.read(); // eslint-disable-line no-await-in-loop
			if (raw) return raw;
		}
		return undefined;
	}
}
