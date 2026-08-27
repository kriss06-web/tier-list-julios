const https = require('https');
const fs = require('fs');

function fetchJson(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch(e) { resolve(null); }
      });
    }).on('error', () => resolve(null));
  });
}

async function run() {
  const ids = [
    'pHfAEi4pQ9g', 'XvKHw8GsbF4', 'oTqm0IhiDw8', '5QDo5I0zZF4',
    'q4lhhnvFT1s', 'JYukO0RDa-c', '3G4LfsP-sT0', 'UfpZj4o5K8c',
    'q6Tu1XOg_8k', 'ULmMu5IJelQ', '__9_cN7I1vY', 'zJGcKXs46jI',
    'mnmDPRiwAeA', '5-_m1BeJatc', 'V3x4I7eqZUc', 'hCOUYe6H9UQ',
    'BDZ_yVKeJ_c', 'WAChez5wvoc', 'WRWOHYeMm7A', 'a6-iCzDRbEE',
    'Hjc4hUemmug', 'GcJofl5DSPs', 'tcnFTcuEKpY', 'qKoshLT-UT8',
    'YXEOQkJAJAw', 'dn6KkmG55zU', '8jSb4hbA5dQ', 'o_GeaGFwAWw',
    'nVBStpo0ZXc', 'nPlAmYXdTh8', '_hRoYbiODLI', 'xQJYtPr_Uug',
    'tejNySOa-Aw', 'bK9CkMH6958', 'QEg45N5MfMA', 'AbjrFjp_8Os',
    '9AcPF8IZpjk', 'okAMhah-vIs', 'jDUY07xH0IM', '5IY9LsiuHgc',
    'FSTUnPGEtnc', 'sWEQmtLvgsU', 'c-BigojW0qA', 'qlmsjfysVGw',
    'QpBco_IW9DQ', 'P0vl6HkbVGo', 'iaCCAvrrBNk', 'eIKY2cevY6Y',
    'GbVZsR9jrVk', 'QE6ZBa5WFV0', 'enVp5AemvKg', 't4tRyNw9WbE',
    'XGKcOpAKzxM', 'Ply-Vp0-QNI', 'HEZ1or_Ct1M', 'Bw8Ik9pP-E4',
    'ue0B8WJywCM', '5hWA1xA-VR8', 'My2GqbTNKSM', 'gteQ1tLgL18',
    'fXgldUPQIUE', 'c_94kyJMVZ8'
  ];

  console.log('Fetching metadata for', ids.length, 'videos...');
  const results = [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    const info = await fetchJson('https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=' + id + '&format=json');
    if (info && info.title) {
      results.push({
        id: id,
        title: info.title,
        author: info.author_name || 'Julios',
        thumbnailUrl: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg',
        maxResThumbnailUrl: 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg',
        youtubeUrl: 'https://www.youtube.com/watch?v=' + id
      });
    } else {
      // Fallback with standard URL if oEmbed failed
      results.push({
        id: id,
        title: 'Vidéo #' + (ids.length - i) + ' (' + id + ')',
        author: 'Julios',
        thumbnailUrl: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg',
        maxResThumbnailUrl: 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg',
        youtubeUrl: 'https://www.youtube.com/watch?v=' + id
      });
    }
  }

  console.log('Processed', results.length, 'videos.');
  fs.mkdirSync('src/data', { recursive: true });
  fs.writeFileSync('src/data/julios_videos.json', JSON.stringify(results, null, 2));
  console.log('Successfully saved to src/data/julios_videos.json');
}

run();
