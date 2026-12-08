// ---------- Funções auxiliares ----------
function pegar(id) {
  return document.getElementById(id);
}

// Lê o número de um campo. Se estiver vazio, devolve 0.
function numero(id) {
  var valor = parseFloat(pegar(id).value);
  if (isNaN(valor)) {
    return 0;
  }
  return valor;
}

function reais(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Número com no máximo 1 casa decimal: 12.5 vira "12,5"
function n1(valor) {
  return valor.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
}

// Mostra o número, ou um traço se não for possível calcular
function mostrar(valor, sufixo) {
  if (valor === null) {
    return "—";
  }
  return n1(valor) + sufixo;
}

// ---------- 1. Risco em 24 horas ----------
function pontosCapturas(capturas) {
  var pontos = capturas * 3;
  if (pontos > 40) {
    pontos = 40;
  }
  return pontos; // máximo 40
}

function pontosVento(vento) {
  if (vento === "sim") {
    return 30;
  }
  return 0; // máximo 30
}

function pontosClima(temperatura, umidade) {
  var pontos = 0;
  if (temperatura >= 25 && temperatura <= 30) {
    pontos = pontos + 15;
  }
  if (umidade >= 60 && umidade <= 80) {
    pontos = pontos + 15;
  }
  return pontos; // máximo 30
}

function risco() {
  var p1 = pontosCapturas(numero("cap"));
  var p2 = pontosVento(pegar("vento").value);
  var p3 = pontosClima(numero("temp"), numero("umid"));
  var total = Math.round(p1 + p2 + p3); // máximo 100

  var cor = "verde";
  var nome = "VERDE";
  var texto = "Baixo risco estimado.";
  if (total >= 65) {
    cor = "vermelho";
    nome = "VERMELHO";
    texto = "Alto risco estimado. Intensificar as inspeções e verificar as armadilhas.";
  } else if (total >= 35) {
    cor = "amarelo";
    nome = "AMARELO";
    texto = "Risco moderado. Reforçar a vistoria e acompanhar as armadilhas.";
  }

  var html = "";
  html += '<div class="semaforo ' + cor + '"><b>' + nome + '</b>: ' + total + ' de 100 pontos<br>' + texto + '</div>';
  html += "<ul>";
  html += "<li>Capturas: " + n1(p1) + " de 40 pontos</li>";
  html += "<li>Vento: " + p2 + " de 30 pontos</li>";
  html += "<li>Temperatura e umidade: " + p3 + " de 30 pontos</li>";
  html += "</ul>";
  html += "<small>Verde abaixo de 35, amarelo de 35 a 64, vermelho a partir de 65.</small>";

  pegar("out-risco").innerHTML = html;
}

// ---------- 2. Indicadores (fórmulas da seção 16 do relatório) ----------
function porcentagemAtacadas(atacadas, avaliadas) {
  if (avaliadas <= 0) {
    return null;
  }
  return (atacadas / avaliadas) * 100;
}

function mediaCapturas(total, armadilhas) {
  if (armadilhas <= 0) {
    return null;
  }
  return total / armadilhas;
}

function taxaVariacao(anterior, atual) {
  if (anterior <= 0) {
    return null;
  }
  return ((atual - anterior) / anterior) * 100;
}

function custoPorHectare(custo, area) {
  if (area <= 0) {
    return null;
  }
  return custo / area;
}

function indicadores() {
  var pct = porcentagemAtacadas(numero("iAtac"), numero("iAval"));
  var media = mediaCapturas(numero("iTotCap"), numero("iNArm"));
  var taxa = taxaVariacao(numero("iAnt"), numero("iAtu"));
  var porHa = custoPorHectare(numero("iCusto"), numero("iArea"));

  var textoHa = "—";
  if (porHa !== null) {
    textoHa = reais(porHa);
  }

  var html = "<table>";
  html += "<tr><th>Indicador</th><th>Resultado</th><th>Fórmula</th></tr>";
  html += "<tr><td>Plantas atacadas</td><td>" + mostrar(pct, "%") + "</td><td>(atacadas ÷ avaliadas) × 100</td></tr>";
  html += "<tr><td>Média de capturas</td><td>" + mostrar(media, "") + "</td><td>total ÷ nº de armadilhas</td></tr>";
  html += "<tr><td>Taxa de variação</td><td>" + mostrar(taxa, "%") + "</td><td>((atual − anterior) ÷ anterior) × 100</td></tr>";
  html += "<tr><td>Custo por hectare</td><td>" + textoHa + "</td><td>custo total ÷ área</td></tr>";
  html += "</table>";

  pegar("out-ind").innerHTML = html;
}

// ---------- 3. Custos ----------
function custos() {
  var equipe = numero("sCD") + numero("sED") + numero("sML");
  var outras = numero("oTec") + numero("oDes") + numero("oEqu");
  var mensal = equipe + outras;
  var meses = numero("meses");
  var periodo = mensal * meses;

  var html = "<table>";
  html += "<tr><td>Equipe (3 profissionais)</td><td>" + reais(equipe) + "</td></tr>";
  html += "<tr><td>Outras despesas</td><td>" + reais(outras) + "</td></tr>";
  html += "<tr><th>Total mensal</th><th>" + reais(mensal) + "</th></tr>";
  html += "<tr><th>Total em " + meses + " meses</th><th>" + reais(periodo) + "</th></tr>";
  html += "</table>";
  html += "<small>Salários sem encargos trabalhistas nem benefícios.</small>";

  pegar("out-custo").innerHTML = html;
}

// ---------- Começo: calcula tudo uma vez ----------
risco();
indicadores();
custos();
