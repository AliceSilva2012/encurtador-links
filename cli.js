const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Cole o link do GitHub/deploy: ', async (url) => {
  const res = await fetch(`http://localhost:3500/encurtar?url=${encodeURIComponent(url.trim())}`);
  const dados = await res.json();
  console.log(dados);
  rl.close();
});