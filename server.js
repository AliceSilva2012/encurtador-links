const express = require('express');
const fs = require('fs'); // File System - módulo do Node.js para manipular arquivos.
const path = require('path'); // Path - módulo do Node.js para manipular caminhos de arquivos e diretórios.

const app = express();
const PORT = 3500;
const ARQUIVO_DADOS = path.join(__dirname, 'dados.json'); 

app.use(express.json());

const DOMINIOS_PERMITIDOS = [ // O tipo de link que é permitido encurtar.
  'github.com',
  'github.io',
  'vercel.app',
  'netlify.app',
  'onrender.com',
  'railway.app'
];

let links = []; // Array que vai armazenar os links encurtados.

if (fs.existsSync(ARQUIVO_DADOS)) { // Verifica se o arquivo de dados existe.
  const conteudo = fs.readFileSync(ARQUIVO_DADOS, 'utf-8'); // Lê o conteúdo do arquivo de dados e transforma em um array de objetos.
  links = JSON.parse(conteudo || '[]'); // Se o arquivo estiver vazio nao retorna nada.
}

function salvarDados() { // Função para salvar os dados no arquivo JSON.
  fs.writeFileSync(ARQUIVO_DADOS, JSON.stringify(links, null, 2));
}

app.get('/', (req, res) => { // Rota inicial que explica como usar a API.
  res.json({
    api: 'Encurtador de Links para Devs',
    versao: '1.0.0',
    comoUsar: {
      encurtarPeloNavegador: `http://localhost:${PORT}/encurtar?url=https://github.com/AliceSilva2012/nexsteam`,
      encurtarComApelido: `http://localhost:${PORT}/encurtar?url=https://github.com/AliceSilva2012/nexsteam&alias=nexsteam`,
      listarTodos: `http://localhost:${PORT}/links`,
      deletar: 'DELETE /links/:codigo'
    },
    dominiosPermitidos: DOMINIOS_PERMITIDOS
  });
});

app.post('/encurtar', (req, res) => { // Rota tipo POST.
  const { url, alias } = req.body;

  if (!url) {
    return res.status(400).json({ erro: 'Envie uma URL válida.' }); // ERROR 400 Bad Request (erro de quem enviou o link).
  }

  let urlObj; // variavel que cria um objeto URL para validar a URL enviada.
  try {
    urlObj = new URL(url); // Tenta, se nao der, cai direto no Catch.
  } catch {
    return res.status(400).json({ erro: 'URL inválida. Comece com http:// ou https://' });
  }

  const dominioPermitido = DOMINIOS_PERMITIDOS.find((d) =>
    urlObj.hostname === d || urlObj.hostname.endsWith(`.${d}`)
  );

  if (!dominioPermitido) {
    return res.status(400).json({
      erro: 'Apenas links do GitHub e plataformas de hospedagem permitidas.',
      dominiosPermitidos: DOMINIOS_PERMITIDOS
    });
  }

  const codigo = alias ? alias.trim().toLowerCase() : Math.random().toString(36).substring(2, 7); // usa o link se enviado, ou gera um codigo aleatório de 5 caracteres.

  const codigoJaExiste = links.some((l) => l.codigo === codigo); // Pra nao repetir o mesmo código, verifica se já existe no array links.
  if (codigoJaExiste) {
    return res.status(409).json({ erro: 'Esse apelido/código já está em uso.' });
  }

  const plataforma = dominioPermitido.split('.')[0];
  const novoLink = { codigo, url, plataforma, cliques: 0 }; // objeto que será armazenado no array links lá em cima.

  links.push(novoLink); // "Da git push" no array links.
  salvarDados();

  res.status(201).json({ // 201 (criado com sucesso) - retorna o código do link encurtado e a URL curta.
    mensagem: 'Link encurtado com sucesso!',
    codigo,
    plataforma,
    linkCurto: `http://localhost:${PORT}/${codigo}`
  });
});

app.get('/encurtar', (req, res) => { // Rota tipo GET para encurtar direto pelo navegador.
  const { url, alias } = req.query;

  if (!url) {
    return res.status(400).json({ erro: 'Passe o link na URL: /encurtar?url=https://github.com/...' });
  }

  let urlObj; // variavel que cria um objeto URL para validar a URL enviada.
  try {
    urlObj = new URL(url); // Tenta, se nao der, cai direto no Catch.
  } catch {
    return res.status(400).json({ erro: 'URL inválida. Comece com http:// ou https://' });
  }

  const dominioPermitido = DOMINIOS_PERMITIDOS.find((d) =>
    urlObj.hostname === d || urlObj.hostname.endsWith(`.${d}`)
  );

  if (!dominioPermitido) {
    return res.status(400).json({
      erro: 'Apenas links do GitHub e plataformas de hospedagem permitidas.',
      dominiosPermitidos: DOMINIOS_PERMITIDOS
    });
  }

  const codigo = alias ? alias.trim().toLowerCase() : Math.random().toString(36).substring(2, 7); // usa o link se enviado, ou gera um codigo aleatório de 5 caracteres.

  const codigoJaExiste = links.some((l) => l.codigo === codigo); // Pra nao repetir o mesmo código, verifica se já existe no array links.
  if (codigoJaExiste) {
    return res.status(409).json({ erro: 'Esse apelido/código já está em uso.' });
  }

  const plataforma = dominioPermitido.split('.')[0];
  const novoLink = { codigo, url, plataforma, cliques: 0 }; // objeto que será armazenado no array links lá em cima.

  links.push(novoLink); // "Da git push" no array links.
  salvarDados();

  res.status(201).json({ // 201 (criado com sucesso) - retorna o código do link encurtado e a URL curta.
    mensagem: 'Link encurtado com sucesso!',
    codigo,
    plataforma,
    linkCurto: `http://localhost:${PORT}/${codigo}`
  });
});

app.get('/links', (req, res) => { // Rota tipo GET.
  res.json(links);
});

app.delete('/links/:codigo', (req, res) => { // Rota tipo DELETE para remover um link salvo.
  const indice = links.findIndex((l) => l.codigo === req.params.codigo); // Procura no array links o código que foi enviado na URL.

  if (indice === -1) { 
    return res.status(404).json({ erro: 'Link não encontrado.' }); // Se não encontrar o código, retorna erro 404 (não encontrado).
  }

  links.splice(indice, 1); // Remove o link do array links.
  salvarDados(); // e salva os dados atualizados no arquivo JSON.

  res.json({ mensagem: 'Link removido com sucesso!' });
});

app.get('/:codigo', (req, res) => { // Rota tipo GET para redirecionar o usuário para a URL original.
  const item = links.find((l) => l.codigo === req.params.codigo); // Procura no array links o código que foi enviado na URL.

  if (!item) {
    return res.status(404).json({ erro: 'Link não encontrado.' }); // Se não encontrar o código, retorna erro 404 (não encontrado).
  }

  item.cliques += 1; // Calcula o número de cliques no link encurtado.
  salvarDados(); // Salva os dados atualizados no arquivo JSON.
  res.redirect(item.url);
});

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});