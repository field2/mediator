export const getImdbUrl = (
	imdbId: string | null | undefined,
	title: string,
	year?: string | null,
	externalId?: string | null
): string => {
	if (imdbId && /^tt\d+$/.test(imdbId)) {
		return `https://www.imdb.com/title/${imdbId}/`;
	}
	if (externalId && /^tt\d+$/.test(externalId)) {
		return `https://www.imdb.com/title/${externalId}/`;
	}

	const query = [title, year].filter(Boolean).join(' ');
	return `https://www.imdb.com/find/?s=tt&q=${encodeURIComponent(query)}`;
};
