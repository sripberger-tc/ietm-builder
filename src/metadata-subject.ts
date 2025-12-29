import VError from "verror"; // eslint-disable-line @typescript-eslint/naming-convention

import {MetadataFileList} from "./metadata-file-list.js";
import {MetadataSource} from "./metadata-source.js";
import {MetadataValidator} from "./metadata-validator.js";


export abstract class MetadataSubject<T> {
	private _metadata?: T;

	abstract get srcDir(): string;
	abstract get metadataSources(): MetadataSource[];
	abstract get metadataValidator(): MetadataValidator<T>;

	async getMetadata(): Promise<T> {
		if (!this._metadata) this._metadata = await this.readMetadata();
		return this._metadata;
	}

	private async readMetadata(): Promise<T> {
		const raw = await MetadataFileList.create(this.srcDir, this.metadataSources).readFirst();
		if (!raw) throw new VError({name: "metadata_not_found"}, "Metadata not found");
		return this.metadataValidator.validate(raw.parse());
	}
}
