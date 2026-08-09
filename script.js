// ====================== DADOS (LocalStorage) ======================
let condominios = JSON.parse(localStorage.getItem("condominios")) || [];
let apartamentos = JSON.parse(localStorage.getItem("apartamentos")) || [];
let clientes = JSON.parse(localStorage.getItem("clientes")) || [];

// ====================== LOGIN ======================
document.getElementById("login-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const identifier = document.getElementById("identifier").value.trim();
  const password = document.getElementById("password").value;
  const errorEl = document.getElementById("login-error");

  if ((identifier === "admin@email.com" || identifier === "inquilino@email.com") && password === "123456") {
    document.getElementById("login-screen").classList.remove("active");
    document.getElementById("app-screen").classList.add("active");
    document.getElementById("user-name").textContent = identifier === "admin@email.com" ? "Administrador" : "Morador";
    errorEl.textContent = "";
    atualizarDashboard();
    renderizarTudo();
  } else {
    errorEl.textContent = "E-mail ou senha incorretos";
  }
});

function logout() {
  document.getElementById("app-screen").classList.remove("active");
  document.getElementById("login-screen").classList.add("active");
  document.getElementById("identifier").value = "";
  document.getElementById("password").value = "";
}

// ====================== NAVEGAÇÃO ======================
function mostrarPagina(pagina) {
  // Remove active de todos os itens do menu
  document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
  
  // Adiciona active no item clicado
  event.target.closest(".nav-item").classList.add("active");

  // Esconde todas as páginas
  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));

  // Mostra a página escolhida
  document.getElementById("page-" + pagina).classList.add("active");

  // Atualiza título
  const titulos = {
    dashboard: ["Dashboard", "Visão geral do sistema"],
    condominios: ["Condomínios", "Gerencie os condomínios cadastrados"],
    apartamentos: ["Apartamentos", "Cadastre apartamentos vinculados aos condomínios"],
    clientes: ["Clientes / Moradores", "Cadastre proprietários e inquilinos"],
    pagamentos: ["Pagamentos", "Controle de boletos e taxas"],
    avisos: ["Avisos", "Mural de comunicados"]
  };

  document.getElementById("page-title").textContent = titulos[pagina][0];
  document.getElementById("page-subtitle").textContent = titulos[pagina][1];

  // Atualiza selects quando necessário
  if (pagina === "apartamentos") preencherSelectCondominios();
  if (pagina === "clientes") preencherSelectApartamentos();
}

// ====================== MODAIS ======================
function abrirModal(id) {
  document.getElementById(id).classList.add("active");

  if (id === "modal-apartamento") preencherSelectCondominios();
  if (id === "modal-cliente") preencherSelectApartamentos();
}

function fecharModal(id) {
  document.getElementById(id).classList.remove("active");
}

// Fechar modal clicando fora
document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", function (e) {
    if (e.target === modal) {
      modal.classList.remove("active");
    }
  });
});

// ====================== CONDOMÍNIO ======================
function salvarCondominio(e) {
  e.preventDefault();

  const novo = {
    id: Date.now(),
    nome: document.getElementById("cond-nome").value.trim(),
    endereco: document.getElementById("cond-endereco").value.trim(),
    cnpj: document.getElementById("cond-cnpj").value.trim()
  };

  condominios.push(novo);
  localStorage.setItem("condominios", JSON.stringify(condominios));

  document.getElementById("form-condominio").reset();
  fecharModal("modal-condominio");
  renderizarCondominios();
  atualizarDashboard();
  alert("Condomínio cadastrado com sucesso!");
}

function renderizarCondominios() {
  const tbody = document.getElementById("lista-condominios");
  tbody.innerHTML = "";

  if (condominios.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#64748b;">Nenhum condomínio cadastrado</td></tr>`;
    return;
  }

  condominios.forEach(c => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${c.nome}</strong></td>
      <td>${c.endereco}</td>
      <td>${c.cnpj || "-"}</td>
      <td>
        <button class="btn-action danger" onclick="excluirCondominio(${c.id})">Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function excluirCondominio(id) {
  if (!confirm("Deseja realmente excluir este condomínio?")) return;
  condominios = condominios.filter(c => c.id !== id);
  localStorage.setItem("condominios", JSON.stringify(condominios));
  renderizarCondominios();
  atualizarDashboard();
}

// ====================== APARTAMENTO ======================
function preencherSelectCondominios() {
  const select = document.getElementById("apt-condominio");
  select.innerHTML = `<option value="">Selecione o condomínio</option>`;

  condominios.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.nome;
    select.appendChild(opt);
  });
}

function salvarApartamento(e) {
  e.preventDefault();

  const condominioId = Number(document.getElementById("apt-condominio").value);
  const condominio = condominios.find(c => c.id === condominioId);

  if (!condominio) {
    alert("Selecione um condomínio válido");
    return;
  }

  const novo = {
    id: Date.now(),
    numero: document.getElementById("apt-numero").value.trim(),
    bloco: document.getElementById("apt-bloco").value.trim(),
    andar: document.getElementById("apt-andar").value || null,
    condominioId: condominioId,
    condominioNome: condominio.nome
  };

  apartamentos.push(novo);
  localStorage.setItem("apartamentos", JSON.stringify(apartamentos));

  document.getElementById("form-apartamento").reset();
  fecharModal("modal-apartamento");
  renderizarApartamentos();
  atualizarDashboard();
  alert("Apartamento cadastrado com sucesso!");
}

function renderizarApartamentos() {
  const tbody = document.getElementById("lista-apartamentos");
  tbody.innerHTML = "";

  if (apartamentos.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#64748b;">Nenhum apartamento cadastrado</td></tr>`;
    return;
  }

  apartamentos.forEach(a => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${a.numero}</strong></td>
      <td>${a.bloco}</td>
      <td>${a.condominioNome}</td>
      <td>${a.andar || "-"}</td>
      <td>
        <button class="btn-action danger" onclick="excluirApartamento(${a.id})">Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function excluirApartamento(id) {
  if (!confirm("Deseja realmente excluir este apartamento?")) return;
  apartamentos = apartamentos.filter(a => a.id !== id);
  localStorage.setItem("apartamentos", JSON.stringify(apartamentos));
  renderizarApartamentos();
  atualizarDashboard();
}

// ====================== CLIENTE ======================
function preencherSelectApartamentos() {
  const select = document.getElementById("cli-apartamento");
  select.innerHTML = `<option value="">Selecione o apartamento</option>`;

  apartamentos.forEach(a => {
    const opt = document.createElement("option");
    opt.value = a.id;
    opt.textContent = `${a.numero} - ${a.bloco} (${a.condominioNome})`;
    select.appendChild(opt);
  });
}

function salvarCliente(e) {
  e.preventDefault();

  const apartamentoId = Number(document.getElementById("cli-apartamento").value);
  const apt = apartamentos.find(a => a.id === apartamentoId);

  if (!apt) {
    alert("Selecione um apartamento válido");
    return;
  }

  const novo = {
    id: Date.now(),
    nome: document.getElementById("cli-nome").value.trim(),
    cpf: document.getElementById("cli-cpf").value.trim(),
    email: document.getElementById("cli-email").value.trim(),
    telefone: document.getElementById("cli-telefone").value.trim(),
    tipo: document.getElementById("cli-tipo").value,
    apartamentoId: apartamentoId,
    apartamentoInfo: `${apt.numero} - ${apt.bloco}`
  };

  clientes.push(novo);
  localStorage.setItem("clientes", JSON.stringify(clientes));

  document.getElementById("form-cliente").reset();
  fecharModal("modal-cliente");
  renderizarClientes();
  atualizarDashboard();
  alert("Cliente cadastrado com sucesso!");
}

function renderizarClientes() {
  const tbody = document.getElementById("lista-clientes");
  tbody.innerHTML = "";

  if (clientes.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#64748b;">Nenhum cliente cadastrado</td></tr>`;
    return;
  }

  clientes.forEach(c => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${c.nome}</strong></td>
      <td>${c.cpf}</td>
      <td>${c.email}</td>
      <td>${c.tipo === "PROPRIETARIO" ? "Proprietário" : "Inquilino"}</td>
      <td>${c.apartamentoInfo}</td>
      <td>
        <button class="btn-action danger" onclick="excluirCliente(${c.id})">Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function excluirCliente(id) {
  if (!confirm("Deseja realmente excluir este cliente?")) return;
  clientes = clientes.filter(c => c.id !== id);
  localStorage.setItem("clientes", JSON.stringify(clientes));
  renderizarClientes();
  atualizarDashboard();
}

// ====================== DASHBOARD ======================
function atualizarDashboard() {
  document.getElementById("total-condominios").textContent = condominios.length;
  document.getElementById("total-apartamentos").textContent = apartamentos.length;
  document.getElementById("total-clientes").textContent = clientes.length;
}

// ====================== INICIALIZAÇÃO ======================
function renderizarTudo() {
  renderizarCondominios();
  renderizarApartamentos();
  renderizarClientes();
  atualizarDashboard();
}

// Carrega dados ao abrir
renderizarTudo();