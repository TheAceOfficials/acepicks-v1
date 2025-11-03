// Custom Backend API for Semantic Search
async function handleSearchRequest(query, category, engine) {
  console.log(`[API] Search request: query="${query}", category="${category}", engine="${engine}"`);
  
  try {
    let results = [];
    
    if (engine === 'cohere') {
      results = await searchWithCohereBackend(query, category);
    } else if (engine === 'gemini') {
      results = await searchWithGeminiBackend(query, category);
    }
    
    // Fallback if AI search fails
    if (!results || results.length === 0) {
      console.log('[API] AI search failed, using fallback');
      results = await fallbackSearch(query, category);
    }
    
    console.log(`[API] Returning ${results.length} results`);
    return {
      success: true,
      engine: engine,
      query: query,
      results: results,
      count: results.length
    };
  } catch (error) {
    console.error('[API] Search error:', error);
    return {
      success: false,
      error: error.message,
      results: []
    };
  }
}

async function searchWithCohereBackend(query, category) {
  console.log('[Cohere] Starting semantic search');
  
  try {
    // Step 1: Generate titles using Cohere
    const prompt = `You are an assistant that lists matching titles. Given: "${query}"
Return: a comma-separated list of up to 12 titles (movies, tv shows, anime or manga) that best match the query. Output titles only, no explanations.`;
    
    const cohereResponse = await fetch('https://api.cohere.ai/v1/generate', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_CONFIG.cohere.key}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'command',
        prompt: prompt,
        max_tokens: 200,
        temperature: 0.7
      })
    });
    
    const cohereData = await cohereResponse.json();
    console.log('[Cohere] Raw response:', cohereData);
    
    const aiText = cohereData.generations?.[0]?.text || '';
    // Handle different response formats - split by comma, newline, or numbered list
    let aiTitles = aiText
      .split(/[,\n]/)
      .map(t => t.replace(/^\d+[\.\)]\s*/, '').trim()) // Remove numbering like "1. " or "1) "
      .filter(t => t.length > 2);
    
    // If no valid titles found, try splitting by period
    if (aiTitles.length === 0) {
      aiTitles = aiText.split('.').map(t => t.trim()).filter(t => t.length > 2);
    }
    
    console.log('[Cohere] Extracted titles:', aiTitles);
    
    // Step 2: Re-query TMDb/AniList for each title
    const results = [];
    for (const title of aiTitles.slice(0, 12)) {
      const items = await reQueryByTitle(title, category);
      results.push(...items);
    }
    
    console.log(`[Cohere] Found ${results.length} total items`);
    return results.slice(0, 15);
  } catch (error) {
    console.error('[Cohere] Error:', error);
    return [];
  }
}

async function searchWithGeminiBackend(query, category) {
  console.log('[Gemini] Starting contextual search');
  
  try {
    // Step 1: Get structured response from Gemini
    const prompt = `You are an intelligent recommender. Input: "${query}"
Return strict JSON only:
{
  "candidates": [{"title":"Title 1"}, {"title":"Title 2"}, ...],
  "genres": ["genre1", "genre2"],
  "media_type": "movie|tv|anime|manga|null"
}
Return up to 12 candidates. Return only valid JSON, no markdown.`;
    
    const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_CONFIG.gemini.key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.5 }
      })
    });
    
    const geminiData = await geminiResponse.json();
    console.log('[Gemini] Raw response:', geminiData);
    
    let text = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    text = text.replace(/```json|```/g, '').trim();
    
    let structured = {};
    let titles = [];
    
    try {
      structured = JSON.parse(text);
      console.log('[Gemini] Parsed structure:', structured);
      titles = structured.candidates?.map(c => c.title || c) || [];
    } catch (parseError) {
      console.log('[Gemini] JSON parse failed, extracting titles manually');
      // Fallback: extract any quoted strings as potential titles
      const matches = text.match(/"([^"]+)"/g);
      if (matches) {
        titles = matches.map(m => m.replace(/"/g, ''));
      }
    }
    
    console.log('[Gemini] Extracted titles:', titles);
    
    // Step 2: Re-query for each title
    const results = [];
    for (const title of titles.slice(0, 12)) {
      const items = await reQueryByTitle(title, category);
      results.push(...items);
    }
    
    console.log(`[Gemini] Found ${results.length} total items`);
    return results.slice(0, 15);
  } catch (error) {
    console.error('[Gemini] Error:', error);
    return [];
  }
}

async function reQueryByTitle(title, category) {
  console.log(`[ReQuery] Searching for: "${title}" in category: ${category}`);
  const results = [];
  
  try {
    // Always try TMDb first for movies and TV shows
    if (category === 'all' || category === 'movie' || category === 'tv') {
      const tmdbData = await fetchTMDb(`/search/multi?query=${encodeURIComponent(title)}`);
      if (tmdbData.results && tmdbData.results.length > 0) {
        const filtered = tmdbData.results
          .filter(item => item.poster_path && (item.media_type === 'movie' || item.media_type === 'tv'))
          .slice(0, 1)
          .map(item => ({
            id: item.id,
            title: item.title || item.name,
            poster: `https://image.tmdb.org/t/p/w500${item.poster_path}`,
            year: (item.release_date || item.first_air_date || '').split('-')[0],
            rating: item.vote_average?.toFixed(1) || 'N/A',
            type: item.media_type
          }));
        results.push(...filtered);
        console.log(`[ReQuery] Found ${filtered.length} TMDb results for "${title}"`);
      }
    }
    
    // Try AniList for anime/manga
    if (category === 'all' || category === 'anime' || category === 'manga') {
      const aniQuery = `
        query ($search: String) {
          Page(perPage: 1) {
            media(search: $search) {
              id
              type
              title { english romaji }
              coverImage { large }
              startDate { year }
              averageScore
            }
          }
        }
      `;
      
      const aniResponse = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: aniQuery, variables: { search: title } })
      });
      
      const aniData = await aniResponse.json();
      if (aniData.data?.Page?.media?.[0]) {
        const item = aniData.data.Page.media[0];
        results.push({
          id: item.id,
          title: item.title.english || item.title.romaji,
          poster: item.coverImage.large,
          year: item.startDate?.year || 'N/A',
          rating: item.averageScore ? (item.averageScore / 10).toFixed(1) : 'N/A',
          type: item.type.toLowerCase()
        });
        console.log(`[ReQuery] Found AniList result for "${title}"`);
      }
    }
  } catch (error) {
    console.error(`[ReQuery] Error for "${title}":`, error);
  }
  
  console.log(`[ReQuery] Total results for "${title}": ${results.length}`);
  return results;
}

async function fallbackSearch(query, category) {
  console.log('[Fallback] Using direct search for:', query);
  const results = [];
  
  try {
    // Search TMDb
    if (category === 'all' || category === 'movie' || category === 'tv') {
      const data = await fetchTMDb(`/search/multi?query=${encodeURIComponent(query)}`);
      if (data.results) {
        results.push(...data.results
          .filter(item => item.poster_path && (item.media_type === 'movie' || item.media_type === 'tv'))
          .slice(0, 10)
          .map(item => ({
            id: item.id,
            title: item.title || item.name,
            poster: `https://image.tmdb.org/t/p/w500${item.poster_path}`,
            year: (item.release_date || item.first_air_date || '').split('-')[0],
            rating: item.vote_average?.toFixed(1) || 'N/A',
            type: item.media_type
          })));
      }
    }
    
    // Search AniList
    if (category === 'all' || category === 'anime' || category === 'manga') {
      const aniQuery = `
        query ($search: String) {
          Page(perPage: 10) {
            media(search: $search) {
              id
              type
              title { english romaji }
              coverImage { large }
              startDate { year }
              averageScore
            }
          }
        }
      `;
      
      const aniResponse = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: aniQuery, variables: { search: query } })
      });
      
      const aniData = await aniResponse.json();
      if (aniData.data?.Page?.media) {
        results.push(...aniData.data.Page.media.map(item => ({
          id: item.id,
          title: item.title.english || item.title.romaji,
          poster: item.coverImage.large,
          year: item.startDate?.year || 'N/A',
          rating: item.averageScore ? (item.averageScore / 10).toFixed(1) : 'N/A',
          type: item.type.toLowerCase()
        })));
      }
    }
    
    console.log(`[Fallback] Found ${results.length} results`);
  } catch (error) {
    console.error('[Fallback] Error:', error);
  }
  
  return results;
}
