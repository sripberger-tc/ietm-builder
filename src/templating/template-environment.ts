import Handlebars from "handlebars"; // eslint-disable-line @typescript-eslint/naming-convention


export class TemplateEnvironment<TContext = unknown> {
	handlebars: typeof Handlebars;

	constructor(handlebars: typeof Handlebars) {
		this.handlebars = handlebars;
	}

	static create<TContext>(): TemplateEnvironment<TContext> {
		return new TemplateEnvironment(Handlebars.create());
	}

	registerHelper<TArgs extends unknown[]>(
		name: string,
		fn: TemplateHelperFunction<TContext, TArgs>,
	): void {
		// eslint-disable-next-line func-names
		this.handlebars.registerHelper(name, function(this: TContext, ...args: any) {
			// eslint-disable-next-line @typescript-eslint/no-unsafe-argument
			return fn(this, ...args);
		});
	}

	compile(str: string): TemplateFunction<TContext> {
		return this.handlebars.compile(str);
	}
}

export interface TemplateHelperFunction<TContext, TArgs extends unknown[] = []> {
	(context: TContext, ...args: TArgs): string;
}

export interface TemplateFunction<T = unknown> {
	(context: T): string;
}
