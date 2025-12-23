import {MetadataSourceList} from "./metadata-source-list.js";
import {MetadataSourceSpec} from "./metadata-source.js";
import {MetadataValidator} from "./metadata-validator.js";


export abstract class MetadataSubject<T> {
	private _metadata?: T;

	abstract get metadataSources(): MetadataSourceSpec[];
	abstract get metadataValidator(): MetadataValidator<T>;

	async getMetadata(): Promise<T> {
		if (!this._metadata) {
			const raw = await MetadataSourceList.fromSpecs(this.metadataSources).readFirst();
			if (!raw) throw new Error("Metadata not found");
			this._metadata = this.metadataValidator.validate(raw.parse());
		}
		return this._metadata;
	}
}
