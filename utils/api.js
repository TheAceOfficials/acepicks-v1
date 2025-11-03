const API_CONFIG = {
  tmdb: {
    key: '47568030a3b2a2199c6506353dce636e',
    baseUrl: 'https://api.themoviedb.org/3'
  },
  cohere: {
    key: 'HDMKsnTOvSuboy53CH5ZNhspJxIdX0J34PvWOcj0'
  },
  gemini: {
    key: 'AIzaSyA7lcRE3rwzOeqzDIc0qz20NrkO7lS-oPc'
  },
  anilist: {
    clientId: '31861',
    secret: 'AxbcoGRMcHjRTDE8GFIqpuQUehmxve39S0Qpmnph'
  }
};

async function fetchTMDb(endpoint) {
  const url = `${API_CONFIG.tmdb.baseUrl}${endpoint}${endpoint.includes('?') ? '&' : '?'}api_key=${API_CONFIG.tmdb.key}`;
  const response = await fetch(url);
  return await response.json();
}

async function fetchTrending(type) {
  try {
    if (type === 'movie' || type === 'tv') {
      const data = await fetchTMDb(`/trending/${type}/week`);
      return data.results.slice(0, 10).map(item => ({
        id: item.id,
        title: item.title || item.name,
        poster: `https://image.tmdb.org/t/p/w500${item.poster_path}`,
        year: (item.release_date || item.first_air_date || '').split('-')[0],
        rating: item.vote_average?.toFixed(1),
        type: type
      }));
    } else if (type === 'anime' || type === 'manga') {
      return fetchAniList(type);
    }
    return [];
  } catch (error) {
    console.error(`Error fetching trending ${type}:`, error);
    return [];
  }
}

async function fetchAniList(type) {
  const query = `
    query {
      Page(page: 1, perPage: 10) {
        media(type: ${type.toUpperCase()}, sort: TRENDING_DESC) {
          id
          title { english romaji }
          coverImage { large }
          startDate { year }
          averageScore
        }
      }
    }
  `;

  try {
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    const data = await response.json();
    return data.data.Page.media.map(item => ({
      id: item.id,
      title: item.title.english || item.title.romaji,
      poster: item.coverImage.large,
      year: item.startDate.year,
      rating: item.averageScore ? (item.averageScore / 10).toFixed(1) : 'N/A',
      type: type
    }));
  } catch (error) {
    console.error(`Error fetching ${type}:`, error);
    return [];
  }
}

async function fetchFeaturedPicks() {
  try {
    const movies = await fetchTrending('movie');
    const shows = await fetchTrending('tv');
    const anime = await fetchAniList('anime');
    const all = [...movies.slice(0, 3), ...shows.slice(0, 3), ...anime.slice(0, 4)];
    return all.sort(() => Math.random() - 0.5);
  } catch (error) {
    console.error('Error fetching featured picks:', error);
    return [];
  }
}

async function fetchRandom() {
  const types = ['movie', 'tv', 'anime', 'manga'];
  const promises = types.map(type => fetchTrending(type));
  const results = await Promise.all(promises);
  const all = results.flat();
  return all.sort(() => Math.random() - 0.5).slice(0, 10);
}

async function fetchCandidates(query, category) {
  const candidates = [];
  
  try {
    if (category === 'all' || category === 'movie') {
      const movies = await fetchTMDb(`/search/movie?query=${encodeURIComponent(query)}`);
      candidates.push(...movies.results.slice(0, 20).map(item => ({
        source: 'tmdb',
        id: item.id,
        title: item.title,
        overview: item.overview || '',
        poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
        year: (item.release_date || '').split('-')[0],
        rating: item.vote_average?.toFixed(1),
        type: 'movie'
      })));
    }
    
    if (category === 'all' || category === 'tv') {
      const shows = await fetchTMDb(`/search/tv?query=${encodeURIComponent(query)}`);
      candidates.push(...shows.results.slice(0, 20).map(item => ({
        source: 'tmdb',
        id: item.id,
        title: item.name,
        overview: item.overview || '',
        poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : null,
        year: (item.first_air_date || '').split('-')[0],
        rating: item.vote_average?.toFixed(1),
        type: 'tv'
      })));
    }
    
    if (category === 'all' || category === 'anime') {
      const animeQuery = `
        query ($search: String) {
          Page(perPage: 20) {
            media(search: $search, type: ANIME) {
              id
              title { english romaji }
              description
              coverImage { large }
              startDate { year }
              averageScore
            }
          }
        }
      `;
      
      const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: animeQuery, variables: { search: query } })
      });
      const aniData = await response.json();
      
      candidates.push(...aniData.data.Page.media.map(item => ({
        source: 'anilist',
        id: item.id,
        title: item.title.english || item.title.romaji,
        overview: item.description ? item.description.replace(/<[^>]*>/g, '').slice(0, 500) : '',
        poster: item.coverImage.large,
        year: item.startDate?.year,
        rating: item.averageScore ? (item.averageScore / 10).toFixed(1) : 'N/A',
        type: 'anime'
      })));
    }
    
    if (category === 'all' || category === 'manga') {
      const mangaQuery = `
        query ($search: String) {
          Page(perPage: 20) {
            media(search: $search, type: MANGA) {
              id
              title { english romaji }
              description
              coverImage { large }
              startDate { year }
              averageScore
            }
          }
        }
      `;
      
      const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: mangaQuery, variables: { search: query } })
      });
      const mangaData = await response.json();
      
      candidates.push(...mangaData.data.Page.media.map(item => ({
        source: 'anilist',
        id: item.id,
        title: item.title.english || item.title.romaji,
        overview: item.description ? item.description.replace(/<[^>]*>/g, '').slice(0, 500) : '',
        poster: item.coverImage.large,
        year: item.startDate?.year,
        rating: item.averageScore ? (item.averageScore / 10).toFixed(1) : 'N/A',
        type: 'manga'
      })));
    }
  } catch (error) {
    console.error('Error fetching candidates:', error);
  }
  
  return candidates.filter(item => item.poster);
}

async function rankWithCohere(query, items) {
  if (!items.length) return [];
  
  try {
    const texts = [query, ...items.map(i => `${i.title} ${i.overview}`.slice(0, 500))];
    
    const response = await fetch('https://api.cohere.ai/v1/embed', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_CONFIG.cohere.key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        texts: texts,
        model: 'embed-english-v3.0',
        input_type: 'search_document'
      })
    });
    
    const data = await response.json();
    const embeddings = data.embeddings;
    
    const queryVec = embeddings[0];
    const itemVecs = embeddings.slice(1);
    
    const cosineSimilarity = (a, b) => {
      const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
      const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
      const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
      return dotProduct / (magnitudeA * magnitudeB);
    };
    
    const ranked = items.map((item, i) => ({
      ...item,
      _score: cosineSimilarity(queryVec, itemVecs[i])
    }));
    
    return ranked.sort((a, b) => b._score - a._score).slice(0, 15);
  } catch (error) {
    console.error('Cohere ranking error:', error);
    return items.slice(0, 15);
  }
}

async function rankWithGemini(query, items) {
  if (!items.length) return [];
  
  try {
    const titleList = items.map((item, i) => `${i + 1}. ${item.title} (${item.type})`).join('\n');
    const prompt = `You are analyzing search results for: "${query}"

Available titles:
${titleList}

Based on semantic relevance to the query, return ONLY a JSON array of the numbers (1-${items.length}) for the top 15 most relevant titles, ordered by relevance.
Example format: [5, 12, 3, 8, 1, ...]`;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_CONFIG.gemini.key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3 }
      })
    });
    
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    const rankings = JSON.parse(text.replace(/```json|```/g, '').trim());
    
    const ranked = rankings
      .filter(idx => idx > 0 && idx <= items.length)
      .map(idx => items[idx - 1])
      .filter(Boolean);
    
    return ranked.length > 0 ? ranked : items.slice(0, 15);
  } catch (error) {
    console.error('Gemini ranking error:', error);
    return items.slice(0, 15);
  }
}

async function searchWithCohere(query, category) {
  try {
    const candidates = await fetchCandidates(query, category);
    const ranked = await rankWithCohere(query, candidates);
    return ranked;
  } catch (error) {
    console.error('Cohere search error:', error);
    return [];
  }
}

async function searchWithGemini(query, category) {
  try {
    const candidates = await fetchCandidates(query, category);
    const ranked = await rankWithGemini(query, candidates);
    return ranked;
  } catch (error) {
    console.error('Gemini search error:', error);
    return [];
  }
}
