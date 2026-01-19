// Script para generar hashes de contraseñas
// Ejecutar: node scripts/hashPassword.js

const bcrypt = require('bcrypt');

async function generateHashes() {
  const password = 'Test123!';

  console.log('Generando hash para la contraseña:', password);
  console.log('');

  const hash = await bcrypt.hash(password, 10);

  console.log('Hash generado:');
  console.log(hash);
  console.log('');
  console.log('Copia este hash y actualiza el archivo database/seed.sql');
  console.log('Reemplaza el valor de password_hash en las líneas de INSERT INTO users');
}

generateHashes().catch(console.error);
