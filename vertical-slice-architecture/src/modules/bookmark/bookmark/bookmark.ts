/** A saved item. Every bookmark slice uses this model. */
export type Bookmark = Readonly<{
	id: string;
	title: string;
}>;
