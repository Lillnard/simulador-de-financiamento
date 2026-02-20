// ===============================
// MÁSCARAS CPF E TELEFONE
// ===============================
function mascaraCPF(v) {
  v = v.replace(/\D/g, "");
  v = v.replace(/(\d{3})(\d)/, "$1.$2");
  v = v.replace(/(\d{3})(\d)/, "$1.$2");
  v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  return v;
}

function mascaraTelefone(v) {
  v = v.replace(/\D/g, "");
  v = v.replace(/(\d{2})(\d)/, "($1) $2");
  v = v.replace(/(\d{5})(\d)/, "$1-$2");
  return v;
}

document.getElementById("cpf").addEventListener("input", (e) => {
  e.target.value = mascaraCPF(e.target.value);
});
document.getElementById("telefone").addEventListener("input", (e) => {
  e.target.value = mascaraTelefone(e.target.value);
});

// ===============================
// MÁSCARA DE MOEDA
// ===============================
function aplicarMascaraMoeda(input) {
  input.addEventListener("input", function () {
    let v = this.value.replace(/\D/g, "");
    if (v === "") {
      this.value = "";
      return;
    }
    v = (v / 100).toFixed(2) + "";
    v = v.replace(".", ",");
    v = v.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    this.value = "R$ " + v;
  });
}

aplicarMascaraMoeda(document.getElementById("renda"));
aplicarMascaraMoeda(document.getElementById("valorImovel"));
aplicarMascaraMoeda(document.getElementById("entrada"));

function paraNumero(masked) {
  return Number(
    masked
      .replace(/[^0-9,-]/g, "")
      .replace(/\./g, "")
      .replace(",", ".")
  );
}

// ===============================
// MODO ESCURO
// ===============================
document.getElementById("toggleDark").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

// ===============================
// TROCA DE IDIOMA
// ===============================
let lang = "pt";

const textos = {
  pt: {
    titulo: "Simulador Habitacional Avançado",
    preencha: "Preencha seus dados",
    btnSimular: "Simular",
    btnPDF: "Gerar PDF",
    campos: {
      nome: "Nome completo",
      cpf: "CPF",
      telefone: "Telefone",
      renda: "Renda bruta mensal (R$)",
      ir: "Declarou imposto de renda?",
      imovel: "Valor do imóvel pretendido (R$)",
      entrada: "Valor de entrada (R$)",
      carro: "Possui carro?",
      imovelProprio: "Possui imóvel próprio?",
      prazo: "Prazo (meses)",
      sistema: "Tipo de sistema de amortização",
    },
  },
  en: {
    titulo: "Advanced Housing Loan Simulator",
    preencha: "Fill in your data",
    btnSimular: "Simulate",
    btnPDF: "Generate PDF",
    campos: {
      nome: "Full name",
      cpf: "ID Number",
      telefone: "Phone",
      renda: "Gross monthly income (USD)",
      ir: "Filed income tax?",
      imovel: "Property value (USD)",
      entrada: "Down payment (USD)",
      carro: "Own a car?",
      imovelProprio: "Own a home?",
      prazo: "Term (months)",
      sistema: "Amortization system",
    },
  },
};

function trocarIdioma() {
  lang = lang === "pt" ? "en" : "pt";
  const t = textos[lang];

  document.getElementById("titulo").innerText = t.titulo;
  document.getElementById("preencha").innerText = t.preencha;
  document.getElementById("btnSimular").innerText = t.btnSimular;
  document.getElementById("btnPDF").innerText = t.btnPDF;

  document.getElementById("lblNome").innerText = t.campos.nome;
  document.getElementById("lblCPF").innerText = t.campos.cpf;
  document.getElementById("lblTel").innerText = t.campos.telefone;
  document.getElementById("lblRenda").innerText = t.campos.renda;
  document.getElementById("lblIR").innerText = t.campos.ir;
  document.getElementById("lblValorImovel").innerText = t.campos.imovel;
  document.getElementById("lblEntrada").innerText = t.campos.entrada;
  document.getElementById("lblCarro").innerText = t.campos.carro;
  document.getElementById("lblImovelProprio").innerText =
    t.campos.imovelProprio;
  document.getElementById("lblPrazo").innerText = t.campos.prazo;
  document.getElementById("lblSistema").innerText = t.campos.sistema;
}

document.getElementById("toggleLang").addEventListener("click", trocarIdioma);

// ===============================
// SIMULADOR
// ===============================
let grafico = null;

document
  .getElementById("formSimulador")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const renda = paraNumero(document.getElementById("renda").value);
    const valorImovel = paraNumero(
      document.getElementById("valorImovel").value
    );
    const entrada = paraNumero(document.getElementById("entrada").value);
    const prazo = Number(document.getElementById("prazo").value);
    const sistema = document.getElementById("sistema").value;
    const resultado = document.getElementById("resultado");

    const entradaMin = valorImovel * 0.1;
    if (entrada < entradaMin) {
      resultado.innerHTML = `<h3>Atenção</h3><p>A entrada mínima deve ser de 10%.</p>`;
      return;
    }

    const valorFinanciado = valorImovel - entrada;

    const jurosAno = 0.095;
    const jurosMes = jurosAno / 12;

    let parcelas = [];
    let parcelaInicial = 0;

    if (sistema === "price") {
      parcelaInicial =
        valorFinanciado * (jurosMes / (1 - Math.pow(1 + jurosMes, -prazo)));
      parcelas = Array(prazo).fill(parcelaInicial);
    }

    if (sistema === "sac") {
      const amort = valorFinanciado / prazo;
      for (let i = 0; i < prazo; i++) {
        const saldoDevedor = valorFinanciado - amort * i;
        const juros = saldoDevedor * jurosMes;
        parcelas.push(amort + juros);
      }
      parcelaInicial = parcelas[0];
    }

    const limiteRenda = renda * 0.3;
    const aprovado = parcelaInicial <= limiteRenda;

    resultado.innerHTML = `
      <h3>${lang === "pt" ? "Resultado da Simulação" : "Simulation Result"}</h3>
      <p><strong>${
        lang === "pt" ? "Valor financiado:" : "Financed amount:"
      }</strong> 
      R$ ${valorFinanciado.toLocaleString()}</p>
  
      <p><strong>${
        lang === "pt" ? "Parcela inicial:" : "Initial installment:"
      }</strong> 
      R$ ${parcelaInicial.toFixed(2)}</p>
  
      <p><strong>${
        lang === "pt" ? "Limite pela renda (30%):" : "Income limit (30%):"
      }</strong> 
      R$ ${limiteRenda.toFixed(2)}</p>
  
      <p><strong>Status:</strong>
        <span style="color:${aprovado ? "green" : "red"}; font-weight:bold;">
          ${
            aprovado
              ? lang === "pt"
                ? "Aprovado"
                : "Approved"
              : lang === "pt"
              ? "Reprovado"
              : "Denied"
          }
        </span>
      </p>
    `;

    if (grafico) grafico.destroy();

    const ctx = document.getElementById("graficoParcelas").getContext("2d");

    grafico = new Chart(ctx, {
      type: "line",
      data: {
        labels: parcelas.map((_, i) => i + 1),
        datasets: [
          {
            label: lang === "pt" ? "Valor da Parcela" : "Installment Value",
            data: parcelas,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
      },
    });

    window.ultimaSimulacao = {
      valorFinanciado,
      parcelaInicial,
      limiteRenda,
      aprovado,
    };
  });

// ===============================
// GERAR PDF
// ===============================
document.getElementById("btnPDF").addEventListener("click", () => {
  if (!window.ultimaSimulacao) return alert("Faça uma simulação primeiro!");

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const s = window.ultimaSimulacao;

  doc.setFontSize(18);
  doc.text("Resultado da Simulação", 10, 20);

  doc.setFontSize(12);
  doc.text(
    `Valor financiado: R$ ${s.valorFinanciado.toLocaleString()}`,
    10,
    40
  );
  doc.text(`Parcela inicial: R$ ${s.parcelaInicial.toFixed(2)}`, 10, 50);
  doc.text(`Limite pela renda: R$ ${s.limiteRenda.toFixed(2)}`, 10, 60);
  doc.text(`Status: ${s.aprovado ? "Aprovado" : "Reprovado"}`, 10, 70);

  doc.save("simulacao.pdf");
});

// ===============================
// TELA DE BOAS-VINDAS
// ===============================
document.getElementById("btnEntrar").addEventListener("click", () => {
  document.getElementById("telaBoasVindas").style.opacity = "0";
  setTimeout(() => {
    document.getElementById("telaBoasVindas").style.display = "none";
  }, 400);
});
