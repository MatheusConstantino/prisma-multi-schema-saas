const { Pool } = require("pg");

const pool = new Pool({
	keepAlive: true,
	keepAliveInitialDelayMillis: 30000,
	idleTimeoutMillis: 60000,
	max: 20,
	connectionTimeoutMillis: 5000,
});

module.exports = {
	query: (text: string, params: any[]) => pool.query(text, params),
	getClient: () => pool.connect(),
};
