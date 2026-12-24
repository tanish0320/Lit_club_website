// Shared server settings, read from environment variables.
// Locally they come from the .env file in the project root; in Docker,
// docker-compose.yml passes them in (it also reads the same .env file).

// Load .env if it exists. Variables already set in the environment win.
try {
  process.loadEnvFile();
} catch {
  // no .env file - fine (e.g. inside Docker, where compose sets the variables)
}

// Turn "extra-curricular/literary-club/" or "/extra-curricular/literary-club" into
// "/extra-curricular/literary-club". Empty or "/" means the site runs at the domain root.
const normalizeBasePath = (value) => {
  const p = (value || '').trim().replace(/^\/*/, '/').replace(/\/+$/, '');
  return p === '/' ? '' : p;
};

// The URL path the site is served under, e.g. https://newhorizonindia.edu/extra-curricular/literary-club/
const BASE_PATH = normalizeBasePath(process.env.BASE_PATH);

module.exports = { BASE_PATH, normalizeBasePath };
