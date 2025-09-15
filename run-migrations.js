const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

require("dotenv").config();

const migrationsFolder = [
	path.join(__dirname, "db", "procedures"),
	path.join(__dirname, "db", "functions"),
	path.join(__dirname, "db", "views"),
	path.join(__dirname, "db", "sequences"),
];

for (const folder of migrationsFolder) {
	const folderName = path.basename(folder);
	console.log(`\nProcessando pasta: ${folderName} `);

	if (!fs.existsSync(folder)) {
		console.error(`\nPasta ${folder} não encontrada. Próximo. `);
		continue;
	}

	const sqlFiles = fs
		.readdirSync(folder)
		.filter((f) => f.endsWith(".sql"))
		.sort();
	if (sqlFiles.length === 0) {
		console.log("\nNenhum script de migração SQL encontrado. ");
		continue;
	}

	for (const file of sqlFiles) {
		const command = `psql -h ${process.env.PGHOST} -U ${
			process.env.PGUSER
		} -d ${process.env.PGDATABASE} -p ${
			process.env.PGPORT
		} --set ON_ERROR_STOP=on -f "${path.join(folder, file)}"`;

		try {
			execSync(command, {
				stdio: "inherit",
				env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD },
			});
			console.log(`✅ Sucesso: ${file}`);
		} catch (error) {
			console.error(`❌ Erro ao executar ${file}. Abortando.`);
			process.exit(1);
		}
	}
}
