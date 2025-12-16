import {FromSchema, JSONSchema} from "json-schema-to-ts";

import {MetadataValidator} from "../metadata-validator.js";


export const workPackageMetadataSchema = {
	type: "object",
	additionalProperties: false,
	properties: {
		label: {type: "string"},
		title: {type: "string"},
		paragraphs: {
			type: "array",
			items: {
				type: "object",
				additionalProperties: false,
				properties: {
					id: {type: "string"},
					label: {type: "string"},
					title: {type: "string"},
				},
				required: [
					"id",
					"label",
					"title",
				],
			},
			default: [],
		},
		tables: {
			type: "array",
			items: {
				type: "object",
				additionalProperties: false,
				properties: {
					id: {type: "string"},
					label: {type: "string"},
					title: {type: "string"},
				},
				required: [
					"id",
					"label",
					"title",
				],
			},
			default: [],
		},
		figures: {
			type: "array",
			items: {
				type: "object",
				additionalProperties: false,
				properties: {
					id: {type: "string"},
					label: {type: "string"},
					title: {type: "string"},
					sheets: {type: "array", items: {type: "string"}},
				},
				required: [
					"id",
					"label",
					"title",
					"sheets",
				],
			},
			default: [],
		},
	},
	required: [
		"label",
		"title",
	],
} as const satisfies JSONSchema;

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface WorkPackageMetadata extends FromSchema<typeof workPackageMetadataSchema> {}

export const workPackageMetadataValidator =
	new MetadataValidator<WorkPackageMetadata>(workPackageMetadataSchema);
