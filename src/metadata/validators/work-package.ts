import {FromSchema, JSONSchema} from "json-schema-to-ts";

import {MetadataValidator} from "../metadata-validator.js";


export const paragraphMetadataSchema = {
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
} as const satisfies JSONSchema;

export const tableMetadataSchema = {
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
} as const satisfies JSONSchema;

export const figureMetadataSchema = {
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
} as const satisfies JSONSchema;

export const workPackageMetadataSchema = {
	type: "object",
	additionalProperties: false,
	properties: {
		label: {type: "string"},
		title: {type: "string"},
		paragraphs: {
			type: "array",
			items: paragraphMetadataSchema,
			default: [],
		},
		tables: {
			type: "array",
			items: tableMetadataSchema,
			default: [],
		},
		figures: {
			type: "array",
			items: figureMetadataSchema,
			default: [],
		},
	},
	required: [
		"label",
		"title",
	],
} as const satisfies JSONSchema;

/* eslint-disable @typescript-eslint/no-empty-object-type */
export interface ParagraphMetadata extends FromSchema<typeof paragraphMetadataSchema> {}
export interface TableMetadata extends FromSchema<typeof tableMetadataSchema> {}
export interface FigureMetadata extends FromSchema<typeof figureMetadataSchema> {}
export interface WorkPackageMetadata extends FromSchema<typeof workPackageMetadataSchema> {}
/* eslint-enable @typescript-eslint/no-empty-object-type */

export const workPackageMetadataValidator =
	new MetadataValidator<WorkPackageMetadata>(workPackageMetadataSchema);
