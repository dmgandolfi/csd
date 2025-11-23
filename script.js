document.addEventListener('DOMContentLoaded', async () => {
    const searchInput = document.querySelector('.search-container input');
    const searchButton = document.getElementById('botao-busca');
    const mainSection = document.querySelector('main section');
    let baseDeConhecimento = [];

    // Carrega a base de conhecimento do JSON
    const carregarBaseDeConhecimento = async () => {
        try {
            const response = await fetch('data.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            baseDeConhecimento = data.baseDeConhecimento;
            // Exibe todos os cards assim que os dados são carregados
            renderizarCards(baseDeConhecimento); 
            searchInput.disabled = false;
            searchInput.placeholder = "Filtre por posição, movimento, etc...";
        } catch (error) {
            mainSection.innerHTML = '<p class="error">Falha ao carregar a base de conhecimento. Tente recarregar a página.</p>';
            console.error(error);
        }
    };

    // Função para normalizar strings (remover acentos e converter para minúsculas)
    const normalizarString = (str) => {
        return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    };

    // Renderiza a lista de cards na tela
    const renderizarCards = (items) => {
        mainSection.innerHTML = ''; // Limpa a seção antes de renderizar
        if (items.length === 0) {
            mainSection.innerHTML = '<p class="error">Nenhum resultado encontrado.</p>';
            return;
        }

        items.forEach(item => {
            const article = document.createElement('article');
            article.classList.add('card');
            
            const titulo = document.createElement('h2');
            titulo.textContent = item.titulo;

            const conteudo = document.createElement('div');
            conteudo.classList.add('card-content');
            conteudo.innerHTML = item.conteudo;

            article.appendChild(titulo);
            article.appendChild(conteudo);

            // Evento de clique para expandir/recolher o card
            article.addEventListener('click', () => {
                // Apenas alterna a classe. O CSS cuida da animação.
                article.classList.toggle('expanded');

            });

            mainSection.appendChild(article);
        });
    };

    // Filtra o conteúdo com base na busca do usuário
    const filtrarConteudo = () => {
        const query = normalizarString(searchInput.value);

        // Se a busca estiver vazia, mostra todos os cards novamente
        if (query.length === 0) {
            renderizarCards(baseDeConhecimento);
            return;
        }
        
        // Filtra os itens cujo título inclui o termo de busca
        const resultados = baseDeConhecimento.filter(item => 
            normalizarString(item.titulo).includes(query)
        );
        renderizarCards(resultados);
    };

    // Adiciona os event listeners
    searchInput.addEventListener('keyup', filtrarConteudo);
    searchButton.addEventListener('click', filtrarConteudo);
    
    // Inicia o processo de carregamento
    searchInput.disabled = true;
    searchInput.placeholder = "Carregando...";
    mainSection.innerHTML = '<p class="loading">Carregando base de conhecimento...</p>';
    
    await carregarBaseDeConhecimento();
});
